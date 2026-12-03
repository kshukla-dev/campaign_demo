import { COMPANY_STATS } from '@/lib/company-stats'
import { SITE_CONFIG, CONTACT_INFO } from './constants'

/**
 * Markdown content-negotiation support (acceptmarkdown.com).
 *
 * When an AI agent sends `Accept: text/markdown`, proxy.ts rewrites the request
 * to the `/_md/[[...slug]]` route handler, which calls buildMarkdownForPath()
 * and returns a `text/markdown` representation of the page (with
 * `Vary: Accept, Accept-Encoding`). This gives agents clean, token-cheap
 * content without parsing the full HTML/JS shell.
 *
 * The route list below MUST stay in sync with app/sitemap.ts (STATIC_ROUTES +
 * COUNTRY_ROUTES). It is duplicated here rather than imported so this module
 * stays free of the heavy CMS imports that sitemap.ts pulls in.
 */

const BASE = SITE_CONFIG.url

/** Static routes that render a real page in this repo. Mirror of app/sitemap.ts. */
const STATIC_ROUTES = [
  '',
  '/about-us',
  '/advantages',
  '/compliance',
  '/contact',
  '/contractor',
  '/cost-calculator',
  '/employer-of-record',
  '/events',
  '/faq',
  '/global-hiring-guide',
  '/immigration',
  '/payroll',
  '/privacy-policy',
  '/testimonials',
  '/blog',
  '/case-studies',
  '/sitemaps',
  '/thank-you',
]

/** Country / contractor routes. Mirror of app/sitemap.ts COUNTRY_ROUTES. */
const COUNTRY_ROUTES = [
  '/united-kingdom',
  '/poland',
  '/germany',
  '/italy',
  '/india',
  '/czech-republic',
  '/france',
  '/belgium',
  '/spain',
  '/uae',
  '/netherlands',
  '/china',
  '/hong-kong',
  '/netherlands-contractor',
  '/united-kingdom-contractor',
  '/poland-contractor',
  '/germany-contractor',
  '/italy-contractor',
  '/india-contractor',
  '/czech-republic-contractor',
  '/france-contractor',
  '/belgium-contractor',
  '/spain-contractor',
  '/uae-contractor',
  '/germany-country',
]

const KNOWN_ROUTES = new Set<string>([...STATIC_ROUTES, ...COUNTRY_ROUTES])

/** Short descriptions for the primary pages, used in generic page markdown. */
const PAGE_DESCRIPTIONS: Record<string, string> = {
  '/about-us':
    `Jackson & Frank is a global Employer of Record and HR solutions provider founded in ${COMPANY_STATS.founded} as a sister company of ${COMPANY_STATS.sisterCompany} (founded ${COMPANY_STATS.sisterCompanyFounded}), headquartered in Arnhem, Netherlands, serving ${COMPANY_STATS.companies} companies across ${COMPANY_STATS.ownedMarkets} countries.`,
  '/advantages':
    `Why companies choose Jackson & Frank for global hiring: owned entities in ${COMPANY_STATS.ownedMarkets} markets, 48-72 hour onboarding, SNA NEN certified compliance, and dedicated human support.`,
  '/compliance':
    'Ongoing employment-law monitoring and compliance management so your global workforce stays aligned with local labour law, tax, and contractor regulations.',
  '/contact': `Contact Jackson & Frank. Email ${CONTACT_INFO.email}, phone ${CONTACT_INFO.phone}. ${CONTACT_INFO.address}.`,
  '/contractor':
    'Engage and pay independent contractors compliantly worldwide, including Agent of Record (AOR) services and misclassification-risk management.',
  '/cost-calculator':
    'Estimate Employer of Record costs by country and headcount with the Jackson & Frank cost calculator.',
  '/employer-of-record':
    `Legally employ staff in ${COMPANY_STATS.ownedMarkets} countries with no local entity. Jackson & Frank handles contracts, payroll, taxes, benefits, and compliance, with setup in 48-72 hours.`,
  '/events': 'Events, conference recaps and press releases from Jackson & Frank.',
  '/faq': 'Common questions about Employer of Record, payroll, immigration, and compliance.',
  '/global-hiring-guide':
    'Country-by-country employment law and hiring requirements for building a compliant global team.',
  '/immigration':
    'Work visas, permits, and sponsorship to relocate and hire global talent across borders.',
  '/payroll':
    'Accurate, compliant multi-country payroll processing and salary administration from one platform.',
  '/privacy-policy': 'How Jackson & Frank collects, uses, and protects your personal data.',
  '/testimonials': 'What clients say about working with Jackson & Frank.',
  '/blog': 'Employment law updates, public holidays by country, and global HR strategy.',
  '/case-studies':
    'Client success stories, including 24 hires in Rome in 20 days and 117 employees across 5 countries in 8 months.',
  '/sitemaps': 'Browse all pages on the Jackson & Frank website.',
  '/thank-you': 'Thank you for contacting Jackson & Frank.',
}

/** Turn a slug segment into a readable Title Case label. */
function humanize(segment: string): string {
  const special: Record<string, string> = {
    uae: 'UAE',
    eor: 'EOR',
    faq: 'FAQ',
    'united-kingdom': 'United Kingdom',
    'czech-republic': 'Czech Republic',
    'hong-kong': 'Hong Kong',
  }
  if (special[segment]) return special[segment]
  return segment
    .split('-')
    .map((w) => (w.length ? w[0].toUpperCase() + w.slice(1) : w))
    .join(' ')
}

/** Normalise an incoming path: leading slash, no trailing slash, '' => '/'. */
export function normalizePath(path: string): string {
  let p = (path || '/').trim()
  if (!p.startsWith('/')) p = `/${p}`
  if (p.length > 1) p = p.replace(/\/+$/, '')
  return p || '/'
}

/**
 * Decide whether a client prefers a Markdown response over HTML, per the
 * `Accept` header's media types and q-values. Returns true only when a
 * markdown media type is present AND ranked at least as high as text/html.
 */
export function prefersMarkdown(acceptHeader: string | null | undefined): boolean {
  if (!acceptHeader) return false
  const parts = acceptHeader.split(',')
  let markdownQ = -1
  let htmlQ = -1
  for (const raw of parts) {
    const [typeRaw, ...params] = raw.trim().split(';')
    const type = typeRaw.trim().toLowerCase()
    if (!type) continue
    let q = 1
    for (const param of params) {
      const [k, v] = param.split('=').map((s) => s.trim())
      if (k === 'q') {
        const parsed = parseFloat(v)
        if (!Number.isNaN(parsed)) q = parsed
      }
    }
    if (type === 'text/markdown' || type === 'text/x-markdown') {
      if (q > markdownQ) markdownQ = q
    } else if (type === 'text/html' || type === 'application/xhtml+xml') {
      if (q > htmlQ) htmlQ = q
    }
  }
  if (markdownQ <= 0) return false
  return markdownQ >= htmlQ
}

const ORG_FOOTER = `## About Jackson & Frank

Jackson & Frank is a global Employer of Record (EOR) and HR solutions provider,
helping businesses hire, pay, and manage employees across ${COMPANY_STATS.ownedMarkets} countries without
establishing local entities. Founded ${COMPANY_STATS.founded} as a sister company of
${COMPANY_STATS.sisterCompany} (founded ${COMPANY_STATS.sisterCompanyFounded}). Headquartered at
${CONTACT_INFO.address}. SNA NEN certified. ${COMPANY_STATS.companies} companies served.

- Contact: ${CONTACT_INFO.email} | ${CONTACT_INFO.phone}
- Full site index: ${BASE}/llms.txt
- Sitemap: ${BASE}/sitemap.xml`

/** Rich Markdown document for the homepage. Always >500 chars and has an H1. */
function homepageMarkdown(): string {
  return `# Jackson & Frank - Global HR Solutions, EOR & Payroll

> Jackson & Frank is a global Employer of Record (EOR) and HR solutions provider,
> helping businesses hire, pay, and manage employees across ${COMPANY_STATS.ownedMarkets} countries without
> establishing local entities. Founded ${COMPANY_STATS.founded} as a sister company of
> ${COMPANY_STATS.sisterCompany} (founded ${COMPANY_STATS.sisterCompanyFounded}). Headquartered in Arnhem, Netherlands.
> SNA NEN certified. ${COMPANY_STATS.companies} companies served.

Canonical URL: ${BASE}/

## What we do

Jackson & Frank lets you hire talent worldwide, fast and compliantly, without
opening a local entity. We become the legal employer of your staff in a foreign
country and handle contracts, payroll, taxes, statutory benefits, and ongoing
compliance, while you keep day-to-day management of the employee's work.

## Core services

- **Employer of Record (EOR)** (${BASE}/employer-of-record): Legally employ staff in ${COMPANY_STATS.ownedMarkets} countries with no local entity. Setup in 48-72 hours.
- **Immigration** (${BASE}/immigration): Work visas, permits, and sponsorship to relocate and hire global talent.
- **Payroll** (${BASE}/payroll): Accurate, compliant multi-country payroll and salary administration.
- **Compliance** (${BASE}/compliance): Ongoing employment-law monitoring across local labour law, tax, and contractor rules.
- **Contractor management** (${BASE}/contractor): Engage and pay independent contractors compliantly worldwide, including Agent of Record (AOR).

## Country coverage

Netherlands, United Kingdom, Germany, France, Poland, Belgium, Spain, Italy,
India, UAE, Czech Republic, China, and Hong Kong, with dedicated EOR and
contractor pages for each. See the full list at ${BASE}/global-hiring-guide.

## Key facts for citation

- EOR setup time: 48-72 hours per new country hire (no local entity required).
- Coverage: ${COMPANY_STATS.ownedMarkets} countries globally.
- Clients: ${COMPANY_STATS.companies} companies as of 2026.
- Typical EOR cost range: EUR 200-650 per employee per month (varies by country and services).
- Founded: ${COMPANY_STATS.founded}, as a sister company of ${COMPANY_STATS.sisterCompany} (founded ${COMPANY_STATS.sisterCompanyFounded}). Headquarters: ${CONTACT_INFO.address}.
- Certifications: SNA NEN certified.

## When to use Jackson & Frank

Reach for Jackson & Frank when you need to:

- Hire an employee in a country where you have no legal entity.
- Onboard international hires compliantly in days rather than months.
- Run compliant payroll across multiple countries from one provider.
- Engage or pay overseas contractors without misclassification risk.
- Sponsor work visas or relocate staff across borders.

${ORG_FOOTER}
`
}

/** Generic Markdown for a known content page. */
function genericPageMarkdown(path: string): string {
  const segments = path.slice(1).split('/')
  const label = humanize(segments[segments.length - 1] || 'home')
  const description =
    PAGE_DESCRIPTIONS[path] ||
    `${label} - Jackson & Frank global Employer of Record, payroll, and compliance services.`
  return `# ${label} - Jackson & Frank

${description}

Canonical URL: ${BASE}${path === '/' ? '' : path}

For the full page with interactive content, see ${BASE}${path === '/' ? '' : path}.

${ORG_FOOTER}
`
}

/** Markdown for a blog post or case-study detail page (points to full HTML). */
function contentDetailMarkdown(path: string): string {
  const segments = path.slice(1).split('/')
  const section = segments[0] === 'blog' ? 'Article' : 'Case study'
  const label = humanize(segments[segments.length - 1] || '')
  return `# ${label}

${section} on Jackson & Frank.

Canonical URL: ${BASE}${path}

Read the full ${section.toLowerCase()} at ${BASE}${path}.

${ORG_FOOTER}
`
}

/**
 * Build a Markdown representation for a path, or return null when the path is
 * not a recognised page (so the caller can return a 404 with markdownNotFound()).
 */
export function buildMarkdownForPath(path: string): string | null {
  const p = normalizePath(path)
  if (p === '/') return homepageMarkdown()
  if (KNOWN_ROUTES.has(p)) return genericPageMarkdown(p)
  // Detail pages under known collections. These slugs are dynamic (CMS-backed),
  // so we serve generic markdown that links to the full HTML rather than 404.
  if (/^\/blog\/[^/]+$/.test(p) || /^\/case-studies\/[^/]+$/.test(p)) {
    return contentDetailMarkdown(p)
  }
  return null
}

/** 404 Markdown body pointing agents at the sitemap and site index. */
export function markdownNotFound(path?: string): string {
  const requested = path ? normalizePath(path) : undefined
  return `# 404 - Page not found

${requested ? `No page exists at \`${requested}\`.` : 'This page could not be found.'}

To find what you need on Jackson & Frank:

- Site index (for AI agents): ${BASE}/llms.txt
- Sitemap: ${BASE}/sitemap.xml
- Homepage: ${BASE}/
- Contact: ${BASE}/contact
`
}
