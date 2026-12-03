import { fetchBlogBySlug } from '@/lib/blog'
import type { BlogPost } from '@/types/blog'
import blogFaqs from '@/data/blog-faqs.json'

type FaqEntry = { title?: string; subtitle?: string; items: { question: string; answer: string }[] }

// FAQs for posts whose CMS has no FAQ fields (the legacy CMS API), keyed by
// blog slug. Only used when the post has no FAQs of its own, so FAQs added in
// Sanity always win. The page renders these and emits FAQPage schema from them.
const FAQS_BY_SLUG = blogFaqs as Record<string, FaqEntry>

function withFallbackFaqs(post: BlogPost | null, slug: string): BlogPost | null {
  if (!post || post.faq_items?.length) return post
  const entry = FAQS_BY_SLUG[post.slug] ?? FAQS_BY_SLUG[slug]
  if (!entry?.items?.length) return post
  return {
    ...post,
    faq_title: post.faq_title || entry.title,
    faq_subtitle: post.faq_subtitle || entry.subtitle,
    faq_items: entry.items,
  }
}

/**
 * Resolve a blog post by its URL slug.
 * Tries manual posts first, then Sanity, then the legacy CMS API, then fills
 * in FAQs from src/data/blog-faqs.json when the post has none.
 */
export async function resolveBlog(slug: string): Promise<BlogPost | null> {
  return withFallbackFaqs(await fetchBlogBySlug(slug), slug)
}
