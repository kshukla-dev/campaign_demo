import { createHash } from 'node:crypto'

// Some posts (mostly from the old CMS) have images pasted into the body as
// base64 data URIs. Inlined, they make the post HTML several hundred KB larger
// (and Next sends the body twice: once as HTML, once in the RSC payload), the
// browser cannot lazy-load or cache them, and audit tools flag the page as
// slow. The post page swaps each data URI for a /blog-media URL, and
// app/blog-media/[slug]/[file]/route.ts serves the decoded bytes from the same
// cached post. The file name is a hash of the image, so the URL changes when
// the image does and can be cached as immutable.

const DATA_URI = /data:image\/([a-z0-9.+-]+);base64,([A-Za-z0-9+/=]+)/gi
const IMG_WITH_DATA_SRC =
  /<img\b([^>]*?)\bsrc\s*=\s*(["'])data:image\/([a-z0-9.+-]+);base64,([A-Za-z0-9+/=]+)\2([^>]*)>/gi

const EXTENSIONS: Record<string, string> = {
  png: 'png',
  jpeg: 'jpg',
  jpg: 'jpg',
  gif: 'gif',
  webp: 'webp',
  avif: 'avif',
  'svg+xml': 'svg',
}

export interface InlineImage {
  contentType: string
  bytes: Buffer
}

function imageHash(base64: string): string {
  return createHash('sha256').update(base64).digest('hex').slice(0, 16)
}

function mediaUrl(slug: string, subtype: string, base64: string): string | null {
  const ext = EXTENSIONS[subtype.toLowerCase()]
  if (!ext) return null
  return `/blog-media/${encodeURIComponent(slug)}/${imageHash(base64)}.${ext}`
}

function externalizeString(html: string, slug: string): string {
  if (!html.includes('data:image/')) return html
  // <img> tags first, so they also get lazy loading and async decoding.
  const withImgs = html.replace(IMG_WITH_DATA_SRC, (tag, before, quote, subtype, base64, after) => {
    const url = mediaUrl(slug, subtype, base64)
    if (!url) return tag
    const rest = `${before}${after}`
    const lazy = /\bloading\s*=/i.test(rest) ? '' : ' loading="lazy"'
    const decoding = /\bdecoding\s*=/i.test(rest) ? '' : ' decoding="async"'
    return `<img${before}src=${quote}${url}${quote}${lazy}${decoding}${after}>`
  })
  // Any other data URI (CSS backgrounds, plain URL fields).
  return withImgs.replace(DATA_URI, (uri, subtype, base64) => mediaUrl(slug, subtype, base64) ?? uri)
}

/** Return a copy of `value` with every string (at any depth) passed through `visit`. */
export function mapStrings<T>(value: T, visit: (s: string) => string): T {
  if (typeof value === 'string') return visit(value) as T
  if (Array.isArray(value)) return value.map((v) => mapStrings(v, visit)) as T
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(value)) out[k] = mapStrings(v, visit)
    return out as T
  }
  return value
}
const walk = mapStrings

/** Return a copy of the post with every inline base64 image replaced by its /blog-media URL. */
export function externalizeInlineImages<T>(post: T, slug: string): T {
  return walk(post, (s) => externalizeString(s, slug))
}

/** Find the inline image in the post whose hash and extension match the requested file name. */
export function findInlineImage(post: unknown, file: string): InlineImage | null {
  const match = /^([0-9a-f]{16})\.([a-z]+)$/.exec(file)
  if (!match) return null
  const [, hash, ext] = match
  let found: InlineImage | null = null
  walk(post, (s) => {
    if (found || !s.includes('data:image/')) return s
    for (const m of s.matchAll(DATA_URI)) {
      const subtype = m[1].toLowerCase()
      if (EXTENSIONS[subtype] === ext && imageHash(m[2]) === hash) {
        found = { contentType: `image/${subtype === 'jpg' ? 'jpeg' : subtype}`, bytes: Buffer.from(m[2], 'base64') }
        break
      }
    }
    return s
  })
  return found
}
