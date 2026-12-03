import type { NextConfig } from 'next'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

// Read by absolute path: Next resolves relative imports in this file from the
// process cwd, not from the repo, so a plain JSON import breaks `next start <dir>`.
const blogRedirects: { redirects: Record<string, string> } = JSON.parse(
  readFileSync(join(__dirname, 'src/data/blog-redirects.json'), 'utf8')
)

const nextConfig: NextConfig = {
  reactStrictMode: true,

  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: 'http',
        hostname: '34.247.171.220',
      },
      {
        protocol: 'https',
        hostname: 'jafuploads.s3.eu-west-1.amazonaws.com',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },

  compress: true,

  poweredByHeader: false,

  // Optimize production bundle
  productionBrowserSourceMaps: false,

  // Optimize CSS
  experimental: {
    optimizePackageImports: ['lucide-react', 'framer-motion'],
  },

  // Proxy internal /api/* calls (contact, blog, newsletter) to the live
  // backend. The contact forms and blog service post to relative /api/v1/*
  // URLs which this rewrite forwards server-side.
  // In production nginx routes /api/ to the backend directly; this rewrite
  // only exists so local dev can reach the live API. Pointing it at our own
  // domain in production let crafted /api URLs loop back into the app.
  async rewrites() {
    if (process.env.NODE_ENV === 'production') return []
    return [
      {
        source: '/api/:path*',
        destination: 'https://jacksonandfrank.com/api/:path*',
      },
    ]
  },

  async redirects() {
    return [
      // www → apex (fallback in case DNS/hosting doesn't already handle it)
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.jacksonandfrank.com' }],
        destination: 'https://jacksonandfrank.com/:path*',
        permanent: true,
      },

      // Old blog slugs, generated from src/data/blog-redirects.json. The same
      // file keeps these slugs out of the blog listings and sitemaps.
      ...Object.entries(blogRedirects.redirects).map(([slug, destination]) => ({
        source: `/blog/${slug}`,
        destination,
        permanent: true,
      })),

      // Renamed/typo URL fixes
      {
        source: '/employer-of-records',
        destination: '/employer-of-record',
        permanent: true,
      },

      // Old path-based category URLs (/blog/category/42) → /blog.
      // NOTE: /blog?category=42 is not handled here: a redirect in this file
      // passes the query string through to the destination and would loop. It is
      // redirected to /blog in proxy.ts instead (the filter is client-side and
      // never reads the parameter).
      {
        source: '/blog/category/:id',
        destination: '/blog',
        permanent: true,
      },

      // Career redirects (redirect all career URLs to jobs portal)
      { source: '/career', destination: 'https://jobs.jacksonandfrank.com/', permanent: true },
      { source: '/career/:path*', destination: 'https://jobs.jacksonandfrank.com/', permanent: true },
      { source: '/careers', destination: 'https://jobs.jacksonandfrank.com/', permanent: true },
      { source: '/careers/:path*', destination: 'https://jobs.jacksonandfrank.com/', permanent: true },
      { source: '/assignment/:path*', destination: 'https://jobs.jacksonandfrank.com/', permanent: true },

      // Legacy page aliases
      { source: '/home', destination: '/', permanent: true },
      { source: '/site-map', destination: '/sitemaps', permanent: true },
      { source: '/sitemap', destination: '/sitemaps', permanent: true },
      { source: '/solution', destination: '/employer-of-record', permanent: true },
      { source: '/how-it-works', destination: '/employer-of-record', permanent: true },
      { source: '/countries', destination: '/global-hiring-guide', permanent: true },
      { source: '/salary-calculator', destination: '/global-hiring-guide', permanent: true },
      { source: '/client-portal', destination: '/', permanent: true },
      { source: '/private-policy', destination: '/privacy-policy', permanent: true },

      // Country URL aliases
      { source: '/netherland-contractor', destination: '/netherlands', permanent: true },
      { source: '/netherland-contractors', destination: '/netherlands', permanent: true },
      { source: '/netherlands-contractors', destination: '/netherlands', permanent: true },
      { source: '/czechrepublic', destination: '/czech-republic', permanent: true },
      { source: '/czechrepublic/:path*', destination: '/czech-republic', permanent: true },
      { source: '/czech-republic-eor', destination: '/czech-republic', permanent: true },
      { source: '/unitedkingdom', destination: '/united-kingdom', permanent: true },
      { source: '/unitedkingdom/:path*', destination: '/united-kingdom', permanent: true },

      // Event redirects
      { source: '/en/china-europe-2026', destination: '/resources/events/china-europe-2026', permanent: true },
      { source: '/cn/china-europe-2026', destination: '/resources/events/china-europe-2026', permanent: true },
      { source: '/events/china-europe-2026', destination: '/resources/events/china-europe-2026', permanent: true },
      { source: '/resources/events/china-europe-2026-article', destination: '/resources/events/china-europe-2026', permanent: true },

      // Old blog post URL outside /blog
      { source: '/permanent-establishment-risk-3-questions-remote-hire', destination: '/blog/permanent-establishment-work-from-anywhere-trap', permanent: true },
    ];
  },

  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on'
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload'
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block'
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin'
          },
        ],
      },

      // Long-lived caching for our own static files in public/assets.
      // Note: /_next/static and /_next/image are deliberately NOT set here.
      // Next.js already applies optimal immutable caching to those itself, and
      // overriding them triggers a build warning and can break dev behaviour.
      {
        source: '/assets/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable'
          },
        ],
      },
    ]
  },
}

export default nextConfig

