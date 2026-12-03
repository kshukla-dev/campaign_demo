// Marketing attribution: remember where a visitor came from (UTMs, Google Ads
// click id, and the OpenAI Ads click references click_ref / oppref) so it can be attached to a lead later, even after the visitor
// has moved to another page or comes back another day.
//
// Stored in localStorage under one key, as the first visit that carried
// campaign parameters (never overwritten) and the latest one.

const STORAGE_KEY = 'jf_attribution'
const MAX_AGE_MS = 90 * 24 * 60 * 60 * 1000 // 90 days

export const ATTRIBUTION_PARAMS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
  'gclid',
  // OpenAI Ads: click_ref is set by our ad tracking parameters (click_ref={oppref});
  // oppref is added by OpenAI itself and is a reserved name there.
  'click_ref',
  'oppref',
] as const

export type AttributionParam = (typeof ATTRIBUTION_PARAMS)[number]

export type Touch = Partial<Record<AttributionParam, string>> & {
  landing_page: string
  referrer: string
  at: number
}

export type Attribution = { first?: Touch; last?: Touch }

function read(): Attribution {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const data = JSON.parse(raw) as Attribution
    // Drop touches older than the window
    const fresh = (t?: Touch) => (t && Date.now() - t.at < MAX_AGE_MS ? t : undefined)
    return { first: fresh(data.first), last: fresh(data.last) }
  } catch {
    return {}
  }
}

/**
 * Save the campaign parameters from the current URL, if there are any.
 * Safe to call on every page view: visits without parameters change nothing.
 */
export function captureAttribution(): void {
  if (typeof window === 'undefined') return
  const params = new URLSearchParams(window.location.search)
  const touch: Touch = {
    landing_page: window.location.origin + window.location.pathname,
    referrer: document.referrer,
    at: Date.now(),
  }
  let found = false
  for (const key of ATTRIBUTION_PARAMS) {
    const value = params.get(key)?.trim()
    if (value) {
      touch[key] = value.slice(0, 250)
      found = true
    }
  }
  if (!found) return

  const current = read()
  const next: Attribution = { first: current.first ?? touch, last: touch }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Storage unavailable (private mode, blocked): nothing to keep.
  }
}

/** The saved attribution, or an empty object. */
export function getAttribution(): Attribution {
  if (typeof window === 'undefined') return {}
  return read()
}

/**
 * Values for HubSpot contact properties, keyed by property internal name.
 * utm_* and gclid come from the latest campaign visit; first_* from the first.
 */
export function attributionForHubSpot(): Record<string, string> {
  const { first, last } = getAttribution()
  const out: Record<string, string> = {}
  if (last) {
    for (const key of ATTRIBUTION_PARAMS) if (last[key]) out[key] = last[key] as string
    if (last.gclid) out.hs_google_click_id = last.gclid
    // One property is enough in HubSpot: click_ref, falling back to oppref
    const clickRef = last.click_ref || last.oppref
    if (clickRef) out.click_ref = clickRef
  }
  if (first) {
    if (first.utm_source) out.first_utm_source = first.utm_source
    if (first.utm_medium) out.first_utm_medium = first.utm_medium
    if (first.utm_campaign) out.first_utm_campaign = first.utm_campaign
    out.landing_page = first.landing_page
  }
  return out
}

type HubSpotFormV4 = {
  getFormFieldValues: () => Promise<Array<{ name: string; value: unknown }>>
  setFieldValue: (name: string, value: string) => void
}

type HubSpotFormsV4Api = {
  getForms: () => HubSpotFormV4[]
  getFormFromEvent: (e: Event) => HubSpotFormV4 | undefined
}

function hubSpotApi(): HubSpotFormsV4Api | undefined {
  return (window as unknown as { HubSpotFormsV4?: HubSpotFormsV4Api }).HubSpotFormsV4
}

/**
 * The email typed into the HubSpot v4 form behind a `hs-form-event:*` event,
 * or undefined when it can't be read. Used only to build the SHA-256 hash for
 * Google Ads Enhanced Conversions; the raw address never leaves this call.
 */
export async function hubSpotFormEmail(event?: Event): Promise<string | undefined> {
  if (!event) return undefined
  try {
    const form = hubSpotApi()?.getFormFromEvent(event)
    if (!form) return undefined
    const fields = await form.getFormFieldValues()
    const email = fields.find(({ name }) => name.split('/').pop() === 'email')?.value
    return typeof email === 'string' && email.includes('@') ? email : undefined
  } catch {
    return undefined
  }
}

/**
 * Copy the saved attribution into a HubSpot v4 form's hidden fields. Only
 * fields that exist in the form are touched (names look like
 * "0-1/utm_source"), so this is a no-op until the matching hidden fields are
 * added to the form in HubSpot.
 */
async function fillForm(form: HubSpotFormV4): Promise<void> {
  try {
    captureAttribution() // in case this runs before the page-view capture
    const values = attributionForHubSpot()
    if (!Object.keys(values).length) return
    const fields = await form.getFormFieldValues()
    for (const { name } of fields) {
      const property = name.split('/').pop() as string
      if (values[property]) form.setFieldValue(name, values[property])
    }
  } catch {
    // Never let attribution break the form.
  }
}

/** Handler for the `hs-form-event:on-ready` window event. */
export function fillHubSpotAttribution(event: Event): void {
  try {
    const form = hubSpotApi()?.getFormFromEvent(event)
    if (form) void fillForm(form)
  } catch {
    // ignore
  }
}

/**
 * Fill every HubSpot v4 form that is already ready. Returns how many there
 * were, so callers can tell the form finished before they started listening.
 */
export function fillReadyHubSpotForms(): number {
  try {
    const forms = hubSpotApi()?.getForms() ?? []
    forms.forEach((form) => void fillForm(form))
    return forms.length
  } catch {
    return 0
  }
}
