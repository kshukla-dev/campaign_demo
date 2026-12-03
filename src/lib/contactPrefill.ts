export interface ContactPrefill {
  reason?: string
  email?: string
}

const STORAGE_KEY = 'jf_contact_prefill'

/**
 * Store contact form prefill values in sessionStorage so internal navigation
 * can keep /contact URLs free of query parameters.
 */
export function setContactPrefill(prefill: ContactPrefill): void {
  if (typeof window === 'undefined') return
  try {
    const clean: ContactPrefill = {}
    if (prefill.reason) clean.reason = prefill.reason
    if (prefill.email) clean.email = prefill.email
    if (Object.keys(clean).length === 0) return
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(clean))
  } catch {
    // Ignore storage errors (e.g. private browsing or quota restrictions)
  }
}

/**
 * Read stored contact form prefill values from sessionStorage.
 */
export function getContactPrefill(): ContactPrefill | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as ContactPrefill
    if (!parsed || typeof parsed !== 'object') return null
    return parsed
  } catch {
    return null
  }
}

/**
 * Clear stored contact form prefill values from sessionStorage.
 */
export function clearContactPrefill(): void {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    // Ignore storage errors
  }
}

/**
 * Extract reason/email query params from a /contact href and return a clean
 * /contact href along with the parsed prefill payload.
 */
export function parseContactHref(href: string): {
  cleanHref: string
  prefill: ContactPrefill | null
} {
  if (!href || !href.startsWith('/contact?')) {
    return { cleanHref: href, prefill: null }
  }
  const queryIndex = href.indexOf('?')
  const params = new URLSearchParams(href.slice(queryIndex + 1))
  const reason = params.get('reason') || undefined
  const email = params.get('email') || undefined
  params.delete('reason')
  params.delete('email')

  const remaining = params.toString()
  const cleanHref = remaining ? `/contact?${remaining}` : '/contact'
  const prefill = reason || email ? { reason, email } : null
  return { cleanHref, prefill }
}
