import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import {
  prefersMarkdown,
  buildMarkdownForPath,
  markdownNotFound,
} from '@/lib/markdown-content'

/**
 * Proxy (Next.js 16's renamed Middleware).
 *
 * Implements Markdown content negotiation (acceptmarkdown.com): when an AI agent
 * sends `Accept: text/markdown`, this responds directly with a `text/markdown`
 * view of the page (200) or a markdown 404 body for unknown paths - never the
 * JavaScript HTML shell. Every page response also advertises `Vary: Accept` so a
 * CDN keys the HTML and Markdown variants separately.
 *
 * The markdown helpers are pure string builders (no Node APIs), so this runs
 * safely in the Edge runtime. The `matcher` keeps it off static assets, API
 * routes, and machine-readable files (robots.txt, sitemap.xml, llms.txt).
 */

const MARKDOWN_HEADERS = {
  'Content-Type': 'text/markdown; charset=utf-8',
  'Vary': 'Accept, Accept-Encoding',
  'X-Robots-Tag': 'noindex',
  'Cache-Control': 'public, max-age=0, must-revalidate',
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const accept = request.headers.get('accept')

  // Only negotiate on GET/HEAD requests for page routes. Skip anything that
  // looks like a file (has an extension) so assets are never rewritten.
  const isPageRequest =
    (request.method === 'GET' || request.method === 'HEAD') && !/\.[^/]+$/.test(pathname)

  // Legacy /blog?category=<id> URLs from the old site. The blog list filters
  // client-side and never reads this parameter, so these URLs only duplicate
  // /blog. Redirect them there (other query params, e.g. UTMs, are kept). A
  // next.config redirect cannot do this: it passes the query string through to
  // the destination and would loop.
  if (isPageRequest && pathname === '/blog' && request.nextUrl.searchParams.has('category')) {
    const url = request.nextUrl.clone()
    url.searchParams.delete('category')
    return NextResponse.redirect(url, 301)
  }

  // Old blog URLs with spaces in the slug (e.g. "/blog/hire in the netherlands
  // ..."). The real post uses hyphens, so send them there.
  if (isPageRequest && pathname.startsWith('/blog/') && pathname.includes('%20')) {
    const url = request.nextUrl.clone()
    url.pathname = pathname.replace(/%20/g, '-').toLowerCase()
    return NextResponse.redirect(url, 301)
  }

  if (isPageRequest && prefersMarkdown(accept)) {
    const md = buildMarkdownForPath(pathname)
    const status = md == null ? 404 : 200
    const body = md ?? markdownNotFound(pathname)
    return new NextResponse(request.method === 'HEAD' ? null : body, {
      status,
      headers: MARKDOWN_HEADERS,
    })
  }

  // For normal HTML responses, advertise that the representation varies by
  // Accept so caches don't hand an HTML page to an agent asking for markdown.
  const res = NextResponse.next()
  res.headers.append('Vary', 'Accept')
  return res
}

export const config = {
  matcher: [
    // Run on everything except Next internals, API routes, and machine-readable
    // files served from /public.
    '/((?!_next/static|_next/image|api|favicon.ico|robots.txt|sitemap.xml|llms.txt|manifest.json).*)',
  ],
}
