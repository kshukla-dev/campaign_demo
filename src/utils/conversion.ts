// Google Ads conversion tracking helpers.
//
// The site loads the Google tag (gtag.js) in app/layout.tsx, which also exposes
// a `window.gtagSendEvent(url)` helper for click→navigate links. For actions
// that should NOT navigate the current tab (a new-tab Calendly link, a form
// submit), fire the conversion event directly via fireContactConversion().

/** Google Ads conversion action name (created in Google Ads, linked to the Google tag). */
export const CONTACT_CONVERSION_EVENT = "ads_conversion_Contact_Us_1";

/**
 * Fire the "Contact Us" Google Ads conversion without navigating away.
 * Safe to call on the server (no-op) and when gtag hasn't loaded yet.
 */
export function fireContactConversion(): void {
  if (typeof window !== "undefined" && typeof window.gtag === "function") {
    window.gtag("event", CONTACT_CONVERSION_EVENT, {});
  }
}

/** GTM dataLayer event name pushed when a HubSpot form on a campaign page is submitted. */
export const HUBSPOT_SUBMIT_EVENT = "hubspot_form_submit";

/**
 * Push a `hubspot_form_submit` event to the GTM dataLayer. In GTM, create a
 * Custom Event trigger with this event name and attach any tags to it.
 * No personal data is sent: only the form, page, campaign and UTMs.
 */
export function pushHubSpotSubmitEvent(details: {
  eventId?: string
  formId?: string
  campaign: string
  utm?: Partial<Record<"utm_source" | "utm_medium" | "utm_campaign" | "utm_content" | "utm_term" | "gclid", string>>
  /** SHA-256 of the normalised email, for Google Ads Enhanced Conversions. */
  sha256Email?: string
}): void {
  if (typeof window === "undefined") return
  const w = window as typeof window & { dataLayer?: Record<string, unknown>[] }
  w.dataLayer = w.dataLayer || []
  w.dataLayer.push({
    // Read in GTM by a "User-Provided Data" variable (Code mode). Hashed only.
    ...(details.sha256Email ? { user_data: { sha256_email_address: details.sha256Email } } : {}),
    event: HUBSPOT_SUBMIT_EVENT,
    // Same id as the server-side lead, so a browser pixel can de-duplicate
    event_id: details.eventId || "",
    form_id: details.formId || "",
    form_campaign: details.campaign,
    form_page: window.location.pathname,
    utm_source: details.utm?.utm_source || "",
    utm_medium: details.utm?.utm_medium || "",
    utm_campaign: details.utm?.utm_campaign || "",
    utm_content: details.utm?.utm_content || "",
    utm_term: details.utm?.utm_term || "",
    has_gclid: details.utm?.gclid ? "yes" : "no",
  })
}

/**
 * SHA-256 hex of an email, normalised the way Google Ads expects (trimmed,
 * lower case). Resolves to undefined if hashing is unavailable or takes longer
 * than `timeoutMs`, so a slow browser never holds up the conversion event.
 */
export async function sha256Email(email: string | undefined, timeoutMs = 400): Promise<string | undefined> {
  if (!email || typeof crypto === "undefined" || !crypto.subtle) return undefined
  const hash = crypto.subtle
    .digest("SHA-256", new TextEncoder().encode(email.trim().toLowerCase()))
    .then((buf) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join(""))
    .catch(() => undefined)
  const timeout = new Promise<undefined>((resolve) => setTimeout(() => resolve(undefined), timeoutMs))
  return Promise.race([hash, timeout])
}

/**
 * Google Ads conversion actions fired straight from the page with gtag. The
 * site's Google tag (G-0SFW22DLWG) is also configured for the Ads account
 * AW-16614177744 in app/layout.tsx, so these need no GTM tag. Do not also add
 * a GTM Ads tag for the same action, or each lead is counted twice.
 */
export const ADS_CONVERSIONS = {
  /** "NL Non-EU - HubSpot form conversion page" (Submit lead form) */
  nlNonEuForm: { sendTo: "AW-16614177744/hLrQCM7326QdEND3oPI9", value: 1.0, currency: "EUR" },
} as const

/**
 * Fire a Google Ads lead conversion plus a GA4 `generate_lead` event.
 * `transactionId` stops the same lead being counted twice; the hashed email
 * feeds Enhanced Conversions. No-op if gtag hasn't loaded.
 */
export function fireAdsLeadConversion(details: {
  sendTo: string
  value?: number
  currency?: string
  transactionId: string
  campaign: string
  sha256Email?: string
}): void {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return
  if (details.sha256Email) {
    window.gtag("set", "user_data", { sha256_email_address: details.sha256Email })
  }
  window.gtag("event", "conversion", {
    send_to: details.sendTo,
    ...(details.value !== undefined ? { value: details.value, currency: details.currency } : {}),
    transaction_id: details.transactionId,
  })
  window.gtag("event", "generate_lead", {
    send_to: "G-0SFW22DLWG",
    form_campaign: details.campaign,
  })
}

/** Resolve to `promise`'s value, or undefined if it takes longer than `ms`. */
export function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | undefined> {
  const timeout = new Promise<undefined>((resolve) => setTimeout(() => resolve(undefined), ms))
  return Promise.race([promise.catch(() => undefined), timeout])
}

/** GTM dataLayer event name pushed when a "Book a call" (Calendly) link on a campaign page is clicked. */
export const BOOK_CALL_CLICK_EVENT = "book_call_click"

/** Push a `book_call_click` event to the GTM dataLayer. */
export function pushBookCallClickEvent(campaign: string): void {
  if (typeof window === "undefined") return
  const w = window as typeof window & { dataLayer?: Record<string, unknown>[] }
  w.dataLayer = w.dataLayer || []
  w.dataLayer.push({ event: BOOK_CALL_CLICK_EVENT, form_campaign: campaign, form_page: window.location.pathname })
}

/** A unique id for one lead, shared by the dataLayer event and the server-side conversion. */
export function newLeadEventId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID().replace(/-/g, "")
  }
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`
}

/**
 * Report a lead to /track/lead, which forwards it to the OpenAI Ads
 * Conversions API with the server-held key. sendBeacon still delivers if the
 * page navigates away right after the submit (e.g. a thank-you redirect).
 */
export function sendServerLead(eventId: string): void {
  if (typeof window === "undefined") return
  const payload = JSON.stringify({ id: eventId, source_url: window.location.origin + window.location.pathname })
  try {
    const sent =
      typeof navigator.sendBeacon === "function" &&
      navigator.sendBeacon("/track/lead", new Blob([payload], { type: "application/json" }))
    if (!sent) {
      void fetch("/track/lead", { method: "POST", body: payload, headers: { "Content-Type": "application/json" }, keepalive: true })
    }
  } catch {
    // Tracking must never break the form
  }
}
