import { getCachedBlog } from '../../../blog/[slug]/cached-data'
import { findInlineImage } from '@/lib/blog-inline-images'

// Serves images that a post has inlined as base64 data URIs (see
// src/lib/blog-inline-images.ts). The file name is a hash of the image bytes,
// so a given URL always returns the same image and can be cached for a year.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string; file: string }> }
) {
  const { slug, file } = await params
  const post = await getCachedBlog(slug)
  const image = post ? findInlineImage(post, file) : null
  if (!image) return new Response('Not found', { status: 404 })

  return new Response(new Uint8Array(image.bytes), {
    headers: {
      'Content-Type': image.contentType,
      'Content-Length': String(image.bytes.length),
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
      // Pasted SVGs can carry scripts; never run them if opened directly.
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    },
  })
}
