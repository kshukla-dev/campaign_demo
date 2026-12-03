import blogRedirects from '@/data/blog-redirects.json'

// Blog slugs that redirect elsewhere (see next.config.ts) or are hidden. The
// CMS can still return these posts, so they are dropped from every listing:
// /blog, /sitemaps, sitemap.xml and related posts.
const RETIRED_SLUGS = new Set<string>([
  ...Object.keys(blogRedirects.redirects),
  ...blogRedirects.hidden,
])

export function isRetiredBlogSlug(slug: string | undefined | null): boolean {
  return !!slug && RETIRED_SLUGS.has(slug.trim())
}
