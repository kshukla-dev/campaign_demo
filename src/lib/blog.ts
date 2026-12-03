'use server'

import type { BlogPost, Category, Tag } from '@/types/blog'
import { mergeManualBlogPosts, getManualBlogBySlug } from '@/data/manual-blog-posts'
import { sanityClient, hasSanityToken } from './sanity'
import { isRetiredBlogSlug } from './blog-redirects'

let API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL as string | undefined) ?? 'https://www.jacksonandfrank.com/api/v1'
if (API_BASE.startsWith('/')) {
  API_BASE = 'https://www.jacksonandfrank.com' + API_BASE
}
const TIMEOUT_MS = 15000

// Cache CMS reads (Sanity + old API) for an hour so blog pages render from the
// ISR cache instead of re-fetching on every request — the previous behaviour
// (force-dynamic) is what caused the multi-second blog load times. Bust the
// cache on publish with revalidateTag('blogs') from a webhook when instant
// freshness is needed.
const BLOG_CACHE = { next: { revalidate: 3600, tags: ['blogs'] } }

const jsonCache = new Map<string, { data: any; timestamp: number }>()
const CACHE_TTL_MS = 3600 * 1000 // 1 hour

// The old CMS API slows down sharply under parallel load (a build fetches
// many posts at once), and a timed-out read would otherwise render the post as
// "not found". Retry network failures and 5xx a few times before giving up.
const MAX_ATTEMPTS = 3

class HttpError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

async function fetchJsonOnce<T>(path: string): Promise<T> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const res = await fetch(`${API_BASE}/${path}`, {
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      ...BLOG_CACHE,
    })
    if (!res.ok) throw new HttpError(res.status, `HTTP ${res.status} ${res.statusText} for ${path}`)
    return (await res.json()) as T
  } finally {
    clearTimeout(timer)
  }
}

async function getJson<T>(path: string): Promise<T> {
  const cached = jsonCache.get(path)
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.data as T
  }

  for (let attempt = 1; ; attempt++) {
    try {
      const data = await fetchJsonOnce<T>(path)
      jsonCache.set(path, { data, timestamp: Date.now() })
      return data
    } catch (err) {
      const retryable = !(err instanceof HttpError) || err.status >= 500
      if (!retryable || attempt >= MAX_ATTEMPTS) throw err
      await new Promise((r) => setTimeout(r, 1000 * attempt))
    }
  }
}

// Maps and sanitizes blog objects (from Sanity, Old CMS, or manual posts).
// Every field has a fallback (coalesce / literal) so a partially filled document
// still renders. Crucially, this strips unused heavy payload fields (like
// recommendedBlogsData which is ~3.38MB in the old API) so cached blog entries
// stay well under Next.js's 2MB data cache limit (~76KB per post).
const POST_FIELDS = `
  "id": _id,
  title,
  "slug": slug.current,
  excerpt,
  body,
  "page_content": "",
  "image_url": coalesce(coverImage.asset->url, coverImageUrl, ""),
  "image_alt": coalesce(coverImage.alt, title),
  "page_type": "blog",
  "featured_page": select(featured == true => 1, 0),
  "estimated_reading_time": estimatedReadingTime,
  "meta_title": coalesce(metaTitle, title),
  "meta_description": coalesce(metaDescription, excerpt, ""),
  "canonical_url": coalesce(canonicalUrl, ""),
  "keywords": coalesce(keywords, ""),
  "status": "PUBLISHED",
  "publish_date": coalesce(publishDate, _createdAt),
  "updated_at": coalesce(updatedDate, _updatedAt),
  "created_at": _createdAt,
  "toc_items": tocItems[]{ "title": title, "anchor": anchor, "level": level },
  "faq_title": faqTitle,
  "faq_subtitle": faqSubtitle,
  "faq_items": faqItems[]{ question, answer },
  "author": coalesce(
    author->{ "id": _id, "name": name, "email": coalesce(email, ""), "image_url": portrait.asset->url, role, linkedin, "bio": message },
    contributors[0].person->{ "id": _id, "name": name, "email": coalesce(email, ""), "image_url": portrait.asset->url, role, linkedin, "bio": message }
  ),
  "categories": categories[]->{ "id": _id, "category_name": name, "slug": slug.current }
`

// Lightweight projection for list/related-post candidates. Everything
// getRelatedBlogs and the blog cards need (slug, title, excerpt, image, date,
// category) and nothing heavy — notably NOT the article `body` Portable Text.
// Keeping this small keeps the cached fetch entry under Next's 2MB data-cache
// limit, so pages that only need summaries stay statically cacheable (ISR)
// instead of silently falling back to dynamic rendering.
const SUMMARY_FIELDS = `
  "id": _id,
  title,
  "slug": slug.current,
  excerpt,
  "image_url": coalesce(coverImage.asset->url, coverImageUrl, ""),
  "image_alt": coalesce(coverImage.alt, title),
  "page_type": "blog",
  "featured_page": select(featured == true => 1, 0),
  "meta_title": coalesce(metaTitle, title),
  "meta_description": coalesce(metaDescription, excerpt, ""),
  "keywords": coalesce(keywords, ""),
  "publish_date": coalesce(publishDate, _createdAt),
  "updated_at": coalesce(updatedDate, _updatedAt),
  "created_at": _createdAt,
  "categories": categories[]->{ "id": _id, "category_name": name, "slug": slug.current }
`

function sanitizePost(post: any): BlogPost {
  if (!post) return post
  // Strip out heavy/unused legacy fields (recommendedBlogsData can be >3.3MB per post)
  // to ensure cached post objects easily fit within Next.js's 2MB data cache limit.
  const { recommendedBlogsData, featuredServiceData, otherServiceData, ...cleanPost } = post

  const keywords: string = typeof cleanPost.keywords === 'string' ? cleanPost.keywords : ''
  const tags = keywords
    ? keywords.split(',').map((s: string) => s.trim()).filter(Boolean)
    : []
  const inThisGuide = Array.isArray(cleanPost.toc_items)
    ? cleanPost.toc_items
        .filter((t: any) => t?.title && t?.anchor)
        .map((t: any) => ({ title: t.title as string, url: `#${t.anchor}` }))
    : []
  return {
    ...cleanPost,
    // Normalize slugs authored with a leading/trailing slash (e.g. "/my-post")
    // so links (/blog/my-post) and lookups resolve regardless of how the slug
    // was typed in the Studio.
    slug: normalizeSlug(cleanPost.slug),
    related_articles: Array.isArray(cleanPost.related_articles)
      ? cleanPost.related_articles.map((r: any) => ({ ...r, slug: normalizeSlug(r?.slug) }))
      : cleanPost.related_articles,
    publish_date: normalizeDateString(cleanPost.publish_date) || normalizeDateString(cleanPost.created_at) || new Date().toISOString(),
    created_at: normalizeDateString(cleanPost.created_at) || cleanPost.created_at,
    updated_at: normalizeDateString(cleanPost.updated_at) || cleanPost.updated_at,
    category_ids: cleanPost.categories?.map((c: any) => c?.slug).filter(Boolean).join(',') || cleanPost.category_ids || '',
    tag_ids: tags.join(',') || cleanPost.tag_ids || '',
    in_this_guide: inThisGuide.length ? inThisGuide : cleanPost.in_this_guide,
    recommendedBlogsData: [],
    featuredServiceData: [],
    otherServiceData: [],
  }
}

/**
 * Only posts whose CMS status is "published" may go live. Sanity's own publish
 * state (perspective:'published') does not cover the Studio's separate Status
 * radio (draft / published / archived), and the old CMS API returns DRAFT posts
 * too, so every source is filtered on status explicitly.
 */
function isPublishedStatus(status: unknown): boolean {
  return typeof status === 'string' && status.trim().toLowerCase() === 'published'
}

const PUBLISHED_ONLY = `_type == "blogPost" && status == "published"`

/** Strip leading/trailing slashes from a CMS slug. */
function normalizeSlug(slug: unknown): string {
  return typeof slug === 'string' ? slug.replace(/^\/+|\/+$/g, '') : (slug as string)
}

/** Normalize space or slash-separated dates (e.g. "2026 03 30" or "2026/03/30") to standard ISO "2026-03-30". */
function normalizeDateString(val?: unknown): string | undefined {
  if (typeof val !== 'string' || !val.trim()) return undefined
  return val.trim().replace(/^(\d{4})[\s/]+(\d{1,2})[\s/]+(\d{1,2})/, '$1-$2-$3')
}

export async function fetchBlogPage(
  page = 1,
  limit = 50
): Promise<{ results: BlogPost[]; count: number }> {
  const start = (page - 1) * limit
  const end = start + limit

  if (!hasSanityToken) {
    console.log('please add sanity token')
    return { results: [], count: 0 }
  }

  const query = `*[${PUBLISHED_ONLY}] | order(coalesce(publishDate, _createdAt) desc) [${start}...${end}] {
    ${POST_FIELDS}
  }`
  const countQuery = `count(*[${PUBLISHED_ONLY}])`

  try {
    const [results, count] = await Promise.all([
      sanityClient.fetch(query, {}, BLOG_CACHE),
      sanityClient.fetch(countQuery, {}, BLOG_CACHE)
    ])
    return {
      results: results.map(sanitizePost),
      count
    }
  } catch {
    console.log('sanity empty')
    return { results: [], count: 0 }
  }
}

/** Every published post from the old CMS API, paged through in full. */
async function fetchOldCmsPosts(): Promise<BlogPost[]> {
  const posts: BlogPost[] = []
  try {
    const limit = 15
    let page = 1
    let guard = 0
    while (guard++ < 20) {
      const json = await getJson<any>(`dynamic-page?page=${page}&limit=${limit}`)
      const results = json?.data?.results || json?.data?.data || []
      if (results.length === 0) break
      posts.push(...results.filter((r: any) => isPublishedStatus(r?.status)).map(sanitizePost))
      if (results.length < limit) break
      page++
    }
  } catch (err) {
    console.error('Error fetching blogs from old CMS API:', err)
  }
  return posts
}

export async function fetchAllBlogs(): Promise<BlogPost[]> {
  const all: BlogPost[] = []

  // 1. Fetch from Old CMS API
  all.push(...(await fetchOldCmsPosts()))

  // 2. Fetch from Sanity (blogs only — nothing else is sourced from Sanity)
  if (!hasSanityToken) {
    // No token configured — prompt to add it, don't error.
    console.log('please add sanity token')
  } else {
    try {
      // perspective:'published' (see sanity.ts) drops unpublished Sanity
      // drafts; PUBLISHED_ONLY additionally drops posts whose Status field is
      // draft or archived.
      const query = `*[${PUBLISHED_ONLY}] | order(coalesce(publishDate, _createdAt) desc) {
        ${POST_FIELDS}
      }`
      const sanityResults = await sanityClient.fetch(query, {}, BLOG_CACHE)
      if (!sanityResults || sanityResults.length === 0) {
        // No published blogs came back from Sanity.
        console.log('sanity empty')
      } else {
        // Blogs found — stay silent.
        all.push(...sanityResults.map(sanitizePost))
      }
    } catch {
      // Treat any Sanity failure as "no blogs came back".
      console.log('sanity empty')
    }
  }

  // 3. Merge with manual blogs, minus slugs that now redirect elsewhere
  return mergeManualBlogPosts(all).filter((post) => !isRetiredBlogSlug(post.slug))
}

/** Keep only the card fields of an old-CMS post, whose list response carries full article bodies. */
function toSummary(post: BlogPost): BlogPost {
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
    estimated_reading_time: post.estimated_reading_time,
    page_content: '',
    author_id: 0,
    related_article_ids: '',
    tag_ids: '',
    meta_title: '',
    meta_description: '',
    canonical_url: '',
    status: '',
  }
}

/**
 * Lightweight list of all published blogs (no article body) for use as
 * related-post and previous/next candidates. Small enough to stay inside Next's
 * 2MB data cache, so the calling page can be statically cached (ISR). Covers
 * Sanity, manual and old-CMS posts: old-CMS posts are reduced to their card
 * fields before caching, so every post can be linked from other posts.
 */
export async function fetchBlogSummaries(): Promise<BlogPost[]> {
  const all: BlogPost[] = []

  if (hasSanityToken) {
    try {
      const query = `*[${PUBLISHED_ONLY}] | order(coalesce(publishDate, _createdAt) desc) {
        ${SUMMARY_FIELDS}
      }`
      const results = await sanityClient.fetch(query, {}, BLOG_CACHE)
      if (results?.length) all.push(...results.map(sanitizePost))
    } catch {
      // Treat any Sanity failure as "no blogs came back".
    }
  }

  // Old-CMS posts the other sources do not already cover
  const known = new Set(all.map((p) => p.slug))
  for (const post of await fetchOldCmsPosts()) {
    if (post.slug && !known.has(post.slug)) {
      known.add(post.slug)
      all.push(toSummary(post))
    }
  }

  return mergeManualBlogPosts(all).filter((post) => !isRetiredBlogSlug(post.slug))
}

export async function fetchBlogBySlug(slug: string): Promise<BlogPost | null> {
  const manual = getManualBlogBySlug(slug)
  if (manual) return manual

  // 1. Try Sanity (only when a token is configured)
  if (hasSanityToken) try {
    // Match the slug with or without a leading slash. Draft and archived posts
    // are excluded by PUBLISHED_ONLY, so their URLs 404.
    const query = `*[${PUBLISHED_ONLY} && (slug.current == $slug || slug.current == "/" + $slug)][0] {
      ${POST_FIELDS},
      "related_articles": relatedPosts[]->{
        "id": _id,
        title,
        "slug": slug.current,
        excerpt,
        "image_url": coalesce(coverImage.asset->url, coverImageUrl, ""),
        "publish_date": coalesce(publishDate, _createdAt),
        "page_type": "blog"
      }
    }`
    const result = await sanityClient.fetch(query, { slug }, BLOG_CACHE)
    if (result) return sanitizePost(result)
  } catch {
    // Silent — fall through to the old API / manual lookup.
  }

  // 2. Try Old API
  try {
    const json = await getJson<any>(`dynamic-page/slug/${encodeURIComponent(slug)}`)
    const data = json?.success && json?.data ? json.data : json?.slug ? json : null
    if (data && isPublishedStatus(data.status)) return sanitizePost(data)
  } catch (err) {
    console.error('Error fetching blog by slug from old CMS API:', err)
  }

  return null
}

export async function fetchCategories(): Promise<Category[]> {
  const allCats: Category[] = []

  // 1. Fetch Old API Categories
  try {
    const json = await getJson<any>('category')
    const results = json?.data?.rows || json?.data || []
    allCats.push(...results)
  } catch (err) {
    console.error('Error fetching categories from old CMS API:', err)
  }

  // 2. Fetch Sanity blog categories (needed to label/filter Sanity blog posts).
  //    Skipped silently when no token is configured; never logs on failure.
  if (hasSanityToken) try {
    const query = `*[_type == "blogCategory"] {
      "id": _id,
      "category_name": name,
      "slug": slug.current
    }`
    const sanityCats = await sanityClient.fetch(query, {}, BLOG_CACHE)
    allCats.push(...sanityCats)
  } catch {
    // Silent.
  }

  return allCats
}

export async function fetchTags(): Promise<Tag[]> {
  if (!hasSanityToken) return []
  try {
    // The blogPost schema has no tags array — keywords is a comma-separated
    // string. Collect and de-duplicate them into tag objects.
    const raw: string[] = await sanityClient.fetch(
      `*[${PUBLISHED_ONLY} && defined(keywords)].keywords`,
      {},
      BLOG_CACHE
    )
    const set = new Set<string>()
    ;(raw || []).forEach((k) =>
      (k || '').split(',').forEach((t) => {
        const v = t.trim()
        if (v) set.add(v)
      })
    )
    return Array.from(set).map((t, i) => ({ id: i, tag_name: t, name: t, tag: t }))
  } catch {
    return []
  }
}
