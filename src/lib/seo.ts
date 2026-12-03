import type { Metadata } from "next"
import { SITE_CONFIG } from "./constants"

interface GenerateMetadataOptions {
  title?: string
  description?: string
  path?: string
  image?: string
  noIndex?: boolean
  /**
   * No longer needed: every title is now built as an absolute title with the
   * brand added only when it fits. Kept so existing callers still compile.
   */
  absoluteTitle?: boolean
  type?: "website" | "article" | "product"
  publishedTime?: string
  modifiedTime?: string
  authors?: string[]
  /** Open Graph article:section (e.g. "Press release", "Events") */
  articleSection?: string
  /** Open Graph article:tag — same topics as meta/structured data */
  articleTags?: string[]
}

// Search results show roughly 60 characters of a title before cutting it off.
const MAX_TITLE_LENGTH = 60
const MAX_DESCRIPTION_LENGTH = 160

// Strip a brand suffix in case the caller's title (JSON data, CMS field,
// hardcoded string, etc.) already bakes one in, so it's never doubled.
function stripBrandSuffix(title: string): string {
  return title.replace(/\s*[|\-–—]\s*Jackson\s*(&|and)\s*Frank\s*$/i, "").trim()
}

// Append " | Jackson & Frank" only when the whole title still fits. Otherwise
// the suffix is what gets cut in results, and Google shows the site name anyway.
function withBrand(title: string): string {
  if (!title) return SITE_CONFIG.name
  const branded = `${title} | ${SITE_CONFIG.name}`
  return branded.length <= MAX_TITLE_LENGTH ? branded : title
}

// Use the page's own description. Never pad it with generic brand copy: a
// short, specific description beats a long boilerplate one. Only trim ones
// that would be cut off, preferring a sentence end over a mid-word cut.
function optimizeDescription(description: string): string {
  const clean = description ? description.replace(/\s+/g, " ").trim() : ""
  if (clean.length <= MAX_DESCRIPTION_LENGTH) return clean

  const window = clean.substring(0, MAX_DESCRIPTION_LENGTH)
  const sentenceEnd = Math.max(window.lastIndexOf(". "), window.lastIndexOf("? "), window.lastIndexOf("! "))
  if (sentenceEnd >= 100) return window.substring(0, sentenceEnd + 1)

  const lastSpace = window.substring(0, MAX_DESCRIPTION_LENGTH - 3).lastIndexOf(" ")
  return window.substring(0, lastSpace > 0 ? lastSpace : MAX_DESCRIPTION_LENGTH - 3).replace(/[,;:]$/, "") + "..."
}

export function generateMetadata({
  title,
  description,
  path = "",
  image,
  noIndex = false,
  type = "website",
  publishedTime,
  modifiedTime,
  authors,
  articleSection,
  articleTags,
}: GenerateMetadataOptions = {}): Metadata {
  // Every route gets an absolute title built here, so the root layout's
  // "%s | Jackson & Frank" template can't push a title past the limit.
  const finalTitle = withBrand(stripBrandSuffix(title || ""))

  const fullDescription = optimizeDescription(description || SITE_CONFIG.description)
  const url = `${SITE_CONFIG.url}${path}`
  const ogImage = image
    ? (image.startsWith("http") ? image : `${SITE_CONFIG.url}${image.startsWith("/") ? image : `/${image}`}`)
    : `${SITE_CONFIG.url}${SITE_CONFIG.ogImage}`

  const metadata: Metadata = {
    title: { absolute: finalTitle },
    description: fullDescription,
    authors: authors?.map(name => ({ name })) || [{ name: SITE_CONFIG.name }],
    metadataBase: new URL(SITE_CONFIG.url),
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: finalTitle,
      description: fullDescription,
      url,
      siteName: SITE_CONFIG.name,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: finalTitle,
        },
      ],
      locale: "en_US",
      type: (type === "product" ? "website" : (type || "website")) as "website" | "article",
      ...(publishedTime && { publishedTime }),
      ...(modifiedTime && { modifiedTime }),
      ...(type === "article" && articleSection ? { section: articleSection } : {}),
      ...(type === "article" && articleTags?.length ? { tags: articleTags } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: finalTitle,
      description: fullDescription,
      images: [ogImage],
    },
    robots: {
      index: !noIndex,
      follow: !noIndex,
      googleBot: {
        index: !noIndex,
        follow: !noIndex,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    verification: {
      other: {
        "msvalidate.01": "60E5EC820D7200BA2607ABDCD07B0CFF",
      },
    },
  }

  return metadata
}

