// Re-export all blog utility functions from the canonical utils location
export {
  ensureImageAlt,
  applyStatCorrections,
  demoteBodyH1s,
  formatBlogDate,
} from '@/utils/blog'

import type { BlogPost } from '@/types/blog'

const RELATED_COUNT = 3

function byDateDesc(a: BlogPost, b: BlogPost): number {
  const da = a.publish_date ? +new Date(a.publish_date) : 0
  const db = b.publish_date ? +new Date(b.publish_date) : 0
  return (Number.isNaN(db) ? 0 : db) - (Number.isNaN(da) ? 0 : da) || (a.slug ?? '').localeCompare(b.slug ?? '')
}

/**
 * The posts published just after and just before `post` in `pool` (wrapping
 * around), closest first. Neighbours are symmetric, so across the blog every
 * post is picked by the posts next to it and no post is left without links.
 */
function neighbours(post: BlogPost, pool: BlogPost[], count: number): BlogPost[] {
  const sorted = [...pool.filter(b => b.slug !== post.slug), post].sort(byDateDesc)
  const at = sorted.findIndex(b => b.slug === post.slug)
  const picked: BlogPost[] = []
  for (let step = 1; picked.length < count && step < sorted.length; step++) {
    for (const i of [at + step, at - step]) {
      const b = sorted[((i % sorted.length) + sorted.length) % sorted.length]
      if (b.slug !== post.slug && !picked.includes(b) && picked.length < count) picked.push(b)
    }
  }
  return picked
}

/**
 * The posts published immediately before and after `post`. Shown as
 * previous/next links at the end of each article, they chain every post to its
 * neighbours, so each post is linked from at least one other post.
 */
export function getAdjacentBlogs(post: BlogPost, all: BlogPost[]): { previous: BlogPost | null; next: BlogPost | null } {
  const seen = new Set<string>()
  const sorted = [...all.filter(b => b.slug !== post.slug), post]
    .filter(b => b.slug && !seen.has(b.slug) && seen.add(b.slug))
    .sort(byDateDesc)
  const at = sorted.findIndex(b => b.slug === post.slug)
  return { previous: sorted[at + 1] ?? null, next: at > 0 ? sorted[at - 1] : null }
}

/**
 * Returns up to 3 related blog posts for a given post.
 * First uses the post's own related_articles field, then the posts published
 * nearest to it in the same category, then its nearest posts overall.
 */
export function getRelatedBlogs(post: BlogPost, all: BlogPost[]): BlogPost[] {
  const others = all.filter(b => b.slug !== post.slug)

  // 1. Use explicitly linked related articles if available
  if (post.related_articles && post.related_articles.length > 0) {
    const relatedSlugs = new Set(post.related_articles.map(r => r.slug))
    const fromRelated = others.filter(b => relatedSlugs.has(b.slug))
    if (fromRelated.length >= RELATED_COUNT) return fromRelated.slice(0, RELATED_COUNT)
  }

  // 2. Nearest posts in the same category
  const postCats = (post.category_ids ?? '').split(',').map(s => s.trim()).filter(Boolean)
  const sameCat = others.filter(b => {
    const bCats = (b.category_ids ?? '').split(',').map(s => s.trim()).filter(Boolean)
    return bCats.some(c => postCats.includes(c))
  })
  const fromCategory = neighbours(post, sameCat, RELATED_COUNT)
  if (fromCategory.length >= RELATED_COUNT) return fromCategory

  // 3. Fill the rest with the nearest posts overall
  const fill = neighbours(post, others, RELATED_COUNT + fromCategory.length).filter(b => !fromCategory.includes(b))
  return [...fromCategory, ...fill].slice(0, RELATED_COUNT)
}
