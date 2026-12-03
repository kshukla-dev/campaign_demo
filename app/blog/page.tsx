import { COMPANY_STATS, fillStats } from '@/lib/company-stats'
import { fetchAllBlogs, fetchCategories } from '@/lib/blog'
import {
  buildPageSchemaGraph,
  buildCollectionPageSchema,
  buildFaqSchema,
} from '@/lib/schema'
import { JsonLd } from '@/components/seo/JsonLd'
import type { BlogPost, Category } from '@/types/blog'
import blogDataRaw from '@/data/blog.json'
const blogData = fillStats(blogDataRaw)
import BlogListClient from './BlogListClient'

// Regenerate the post list hourly (ISR) so newly published posts appear without
// a redeploy, while keeping /blog statically cached for fast TTFB and efficient
// crawling. Category filtering happens client-side in BlogListClient, and legacy
// /blog?category=... URLs are redirected to /blog in proxy.ts.
export const revalidate = 3600

/**
 * Keep only what the post cards need. fetchAllBlogs returns each post's full
 * article (body / page_content), and everything passed to BlogListClient is
 * serialised into the page, so sending whole posts made /blog ~4.6MB of HTML.
 */
function toListItem(post: BlogPost): BlogPost {
  return {
    id: post.id,
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    image_url: post.image_url,
    publish_date: post.publish_date,
    created_at: post.created_at,
    updated_at: post.updated_at,
    category_ids: post.category_ids,
    page_type: post.page_type,
    featured_page: post.featured_page,
    page_content: '',
    author_id: 0,
    estimated_reading_time: null,
    related_article_ids: '',
    tag_ids: '',
    meta_title: '',
    meta_description: '',
    canonical_url: '',
    status: '',
  }
}

/**
 * Server component: loads the post list before rendering so every post link
 * and title is in the HTML. Without this the list only appeared after
 * hydration, leaving crawlers with no path from /blog to individual articles.
 */
export default async function BlogPage() {
  let blogs: BlogPost[] = []
  let categories: Category[] = []

  try {
    const [bs, cats] = await Promise.all([fetchAllBlogs(), fetchCategories()])
    blogs = bs.map(toListItem)
    categories = cats
  } catch {
    // Still render the page shell if the CMS is unreachable.
    blogs = []
    categories = []
  }

  const schema = buildPageSchemaGraph([
    ...buildCollectionPageSchema({
      path: '/blog',
      name: 'Blog - Global HR & EOR Insights',
      description:
        `Insights on global workforce management, hiring trends, payroll, immigration, and Employer of Record best practices across ${COMPANY_STATS.ownedMarkets} countries.`,
      numberOfItems: blogs.length,
      pageNameForBreadcrumb: 'Blog',
    }),
    ...buildFaqSchema({ path: '/blog', faq: blogData.faqs.items }),
  ])

  return (
    <>
      <JsonLd data={schema} />
      <BlogListClient blogs={blogs} categories={categories} />
    </>
  )
}
