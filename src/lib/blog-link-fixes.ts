import { mapStrings } from './blog-inline-images'
import { CALENDLY_URL } from './constants'

// Links inside CMS post bodies that are dead or go through a redirect. Fixing
// them here keeps posts free of broken links (flagged by site audits) until the
// post itself is edited in the CMS. A string value replaces the URL; null
// removes the link but keeps its text. Checked October 2026.
const LINK_FIXES: Record<string, string | null> = {
  // Internal links that only reach the page through a redirect
  '/employer-of-records': '/employer-of-record',
  '/blog/global-hiring-models-explained': '/blog/global-hiring-models-guide',
  // External pages that moved
  'https://ind.nl/en/recognised-sponsors': 'https://ind.nl/en/public-register-recognised-sponsors',
  'https://www.gesetze-im-internet.de/efzg/': 'https://www.gesetze-im-internet.de/entgfg/',
  'https://www.claeysengels.be/en': 'https://www.claeysengels.be/',
  'https://vistoperitalia.esteri.it/home/en': 'https://vistoperitalia.esteri.it/',
  'https://www.ser.nl/en/themes/work/collective-labour-agreement': 'https://www.ser.nl/en',
  'https://www.oecd.org/content/dam/oecd/en/data/datasets/family-database/pf2_1_parental_leave_systems.pdf':
    'https://www.oecd.org/en/data/datasets/oecd-family-database.html',
  // External pages that no longer exist
  'https://ambabidjan.esteri.it/en/servizi-consolari-e-visti/servizi-per-il-cittadino-straniero/visti/the-decreto-flussi-foreign-workers-quota-decree/': null,
}

const SITE = /^https?:\/\/(www\.)?jacksonandfrank\.com(?=\/)/i
const ANCHOR = /<a\b([^>]*?)\bhref\s*=\s*(["'])([^"']*)\2([^>]*)>([\s\S]*?)<\/a>/gi

// Posts may hardcode an old Calendly booking link; send them to the current one (HubSpot Meetings)
const OLD_CALENDLY = /^https?:\/\/(www\.)?calendly\.com\//i

function lookup(href: string): string | null | undefined {
  if (OLD_CALENDLY.test(href)) return CALENDLY_URL
  const key = href.replace(SITE, '').replace(/&amp;/g, '&')
  if (key in LINK_FIXES) return LINK_FIXES[key]
  const noSlash = key.replace(/\/$/, '')
  for (const k of [noSlash, `${noSlash}/`]) if (k in LINK_FIXES) return LINK_FIXES[k]
  return undefined
}

function fixString(html: string): string {
  if (!html.includes('href')) return html
  return html.replace(ANCHOR, (tag, before, quote, href, after, text) => {
    const fix = lookup(href)
    if (fix === undefined) return tag
    if (fix === null) return text
    return `<a${before}href=${quote}${fix}${quote}${after}>${text}</a>`
  })
}

/** Return a copy of the post with known dead or redirected links fixed. */
export function fixPostLinks<T>(post: T): T {
  return mapStrings(post, fixString)
}
