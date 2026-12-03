import { fillStats } from '@/lib/company-stats'
import { MetadataRoute } from 'next'
import { SITE_CONFIG } from '@/lib/constants'
import { fetchAllBlogs } from '@/blog'

/**
 * Regenerate hourly so newly published posts (CMS or Sanity) enter the sitemap
 * without a redeploy. Kept as ISR rather than force-dynamic so repeated crawler
 * or bot hits don't re-query the CMS on every request.
 */
export const revalidate = 3600

import caseStudiesDataRaw from '@/data/case-studies.json'
const caseStudiesData = fillStats(caseStudiesDataRaw)
// Static routes that exist as real pages in this repo.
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
  '/global-hiring',
  '/global-hiring-guide',
  '/immigration',
  '/payroll',
  '/privacy-policy',
  '/testimonials',
  '/blog',
  '/case-studies',
  '/sitemaps',
  '/resources/events/china-europe-2026',
  '/resources/events/shanghai-international-business-cooperation-2026',
  '/resources/events/ciie-2026',
  '/resources/events/ciie-2026-compliance-roundtable',
]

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

const INSIGHT_INDEX = new Set(['/blog', '/case-studies', '/global-hiring-guide', '/events'])

/**
 * Stable "content last updated" date for static and country pages. These pages
 * change on deploys, not per-request, so we must NOT stamp them with `new Date()`
 * on every hourly regeneration — an always-"now" lastmod is a false freshness
 * signal that Google learns to ignore. Bump this date when static/country page
 * content is meaningfully revised. (Blog and case-study entries keep their own
 * real per-item dates below.)
 */
const STATIC_LAST_MODIFIED = new Date('2026-09-29')

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = SITE_CONFIG.url
  const now = new Date()

  const routes = Array.from(new Set([...STATIC_ROUTES, ...COUNTRY_ROUTES]))

  const staticRoutes: MetadataRoute.Sitemap = routes.map((route) => {
    const isHome = route === ''
    const isIndex = INSIGHT_INDEX.has(route)
    return {
      url: `${baseUrl}${route}`,
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: (isHome || isIndex ? 'daily' : 'weekly') as MetadataRoute.Sitemap[0]['changeFrequency'],
      priority: isHome ? 1 : isIndex ? 0.9 : 0.8,
    }
  })

  // Case study detail pages
  const caseStudyPages: MetadataRoute.Sitemap = (caseStudiesData.caseStudies || [])
    .filter((cs: { slug?: string }) => cs?.slug)
    .map((cs: { slug: string; date?: string }) => ({
      url: `${baseUrl}/case-studies/${cs.slug}`,
      lastModified: cs.date ? new Date(cs.date) : now,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }))

  // Blog pages (custom CMS + Sanity + manual posts, already merged; slugs in
  // src/data/blog-redirects.json are already removed by fetchAllBlogs)
  let blogPages: MetadataRoute.Sitemap = []
  try {
    const blogs = await fetchAllBlogs()
    blogPages = blogs
      .filter((b) => b?.slug && b.slug.trim() !== '')
      .map((b) => ({
        url: `${baseUrl}/blog/${b.slug}`,
        lastModified: new Date(b.updated_at || b.publish_date || now.toISOString()),
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      }))
  } catch {
    blogPages = []
  }

  return [...staticRoutes, ...caseStudyPages, ...blogPages]
}
