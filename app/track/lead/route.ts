import { NextRequest, NextResponse } from 'next/server'
import { SITE_CONFIG } from '@/lib/constants'

// Server-side lead conversion for OpenAI (ChatGPT) Ads.
//
// The campaign pages call this with navigator.sendBeacon when HubSpot confirms
// a form submission. The API key stays on the server (env var) and is never
// sent to the browser.
//
// Env vars (set on the server, never commit them):
//   OPENAI_ADS_API_KEY          required, conversions API key
//   OPENAI_ADS_PIXEL_ID         optional, defaults to the site's pixel id
//   OPENAI_ADS_PIXEL_ID_GERMANY optional, Germany campaign pixel (defaults to its id)
//   OPENAI_ADS_API_KEY_GERMANY  optional, falls back to OPENAI_ADS_API_KEY
//   OPENAI_ADS_VALIDATE_ONLY    "true" to test without recording conversions
//   OPENAI_ADS_ALLOW_LOCALHOST  "true" to accept calls from localhost
//
// Abuse guards: same-site origin only, an event id can be sent once, and a
// small per-IP rate limit. This process runs as a long-lived Node server, so
// the in-memory guards hold between requests.

export const dynamic = 'force-dynamic'

const ENDPOINT = 'https://bzr.openai.com/v1/events'
const PIXEL_ID = process.env.OPENAI_ADS_PIXEL_ID || 'KvMFMRo3eTuMZnFtSVEtrK'
const GERMANY_PIXEL_ID = process.env.OPENAI_ADS_PIXEL_ID_GERMANY || 'XR62pcYPCyTh8FyRJzYCgA'

const SITE_HOST = new URL(SITE_CONFIG.url).host
const ALLOWED_HOSTS = new Set([SITE_HOST, `www.${SITE_HOST}`])
if (process.env.OPENAI_ADS_ALLOW_LOCALHOST === 'true') {
  ALLOWED_HOSTS.add('localhost:3001')
  ALLOWED_HOSTS.add('localhost:3002')
}

const EVENT_ID = /^[A-Za-z0-9_-]{8,64}$/
const SEEN_TTL_MS = 24 * 60 * 60 * 1000
const RATE_WINDOW_MS = 10 * 60 * 1000
const RATE_MAX = 5

const seenIds = new Map<string, number>()
const hitsByIp = new Map<string, { count: number; resetAt: number }>()

function hostOf(url: string | null): string | null {
  if (!url) return null
  try {
    return new URL(url).host
  } catch {
    return null
  }
}

function rateLimited(ip: string, now: number): boolean {
  const entry = hitsByIp.get(ip)
  if (!entry || entry.resetAt < now) {
    hitsByIp.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS })
    return false
  }
  entry.count += 1
  return entry.count > RATE_MAX
}

function prune(now: number) {
  if (seenIds.size > 5000) for (const [id, at] of seenIds) if (now - at > SEEN_TTL_MS) seenIds.delete(id)
  if (hitsByIp.size > 5000) for (const [ip, e] of hitsByIp) if (e.resetAt < now) hitsByIp.delete(ip)
}

export async function POST(req: NextRequest) {
  const now = Date.now()
  prune(now)

  // Only our own pages may report leads
  const originHost = hostOf(req.headers.get('origin')) ?? hostOf(req.headers.get('referer'))
  if (!originHost || !ALLOWED_HOSTS.has(originHost)) {
    return NextResponse.json({ ok: false, error: 'forbidden' }, { status: 403 })
  }

  let body: { id?: unknown; source_url?: unknown }
  try {
    body = JSON.parse(await req.text())
  } catch {
    return NextResponse.json({ ok: false, error: 'bad_json' }, { status: 400 })
  }
  const id = typeof body.id === 'string' ? body.id : ''
  const sourceUrl = typeof body.source_url === 'string' ? body.source_url.slice(0, 500) : ''
  if (!EVENT_ID.test(id) || !ALLOWED_HOSTS.has(hostOf(sourceUrl) ?? '')) {
    return NextResponse.json({ ok: false, error: 'invalid' }, { status: 400 })
  }

  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown'
  if (rateLimited(ip, now)) {
    return NextResponse.json({ ok: false, error: 'rate_limited' }, { status: 429 })
  }
  if (seenIds.has(id)) {
    return NextResponse.json({ ok: true, duplicate: true })
  }
  seenIds.set(id, now)

  // The Germany campaign pages (/germany and /germany/*) report to their own
  // pixel. OPENAI_ADS_API_KEY_GERMANY is optional: when unset, the shared key is
  // used (set it if OpenAI issued a separate key for the Germany pixel).
  const sourcePath = new URL(sourceUrl).pathname
  const isGermany = sourcePath === '/germany' || sourcePath.startsWith('/germany/')
  const pixelId = isGermany ? GERMANY_PIXEL_ID : PIXEL_ID
  const apiKey = (isGermany && process.env.OPENAI_ADS_API_KEY_GERMANY) || process.env.OPENAI_ADS_API_KEY
  if (!apiKey) {
    console.warn('[track/lead] OPENAI_ADS_API_KEY is not set, lead not sent')
    return NextResponse.json({ ok: false, error: 'not_configured' }, { status: 202 })
  }

  try {
    const res = await fetch(`${ENDPOINT}?pid=${encodeURIComponent(pixelId)}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        validate_only: process.env.OPENAI_ADS_VALIDATE_ONLY === 'true',
        events: [
          {
            id,
            type: 'lead_created',
            timestamp_ms: now,
            source_url: sourceUrl,
            action_source: 'web',
            data: { type: 'customer_action' },
          },
        ],
      }),
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) {
      const detail = (await res.text()).slice(0, 300)
      console.error(`[track/lead] OpenAI responded ${res.status}: ${detail}`)
      seenIds.delete(id) // allow a retry
      return NextResponse.json({ ok: false, error: 'upstream', status: res.status }, { status: 502 })
    }
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[track/lead] request failed:', err)
    seenIds.delete(id)
    return NextResponse.json({ ok: false, error: 'network' }, { status: 502 })
  }
}
