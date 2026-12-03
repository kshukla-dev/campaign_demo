import fs from 'node:fs'
import path from 'node:path'
import { ReactNode } from 'react'
import { COUNTRY_CONFIG } from '@/data/country-config'

// Any top-level URL that no real page claims (e.g. the old /client-login)
// returns a real 404. Without this, the client page below only calls
// notFound() in the browser, so the server answers 200 with the homepage
// canonical, which Google treats as a soft 404.
export const dynamicParams = false

// Only prerender country slugs that have no folder of their own. Slugs with a
// dedicated app/<slug> route must NOT be listed here: a prerendered copy from
// this catch-all would replace that page (it replaced the force-dynamic
// /germany page, serving the homepage title and canonical).
export function generateStaticParams() {
  return Object.keys(COUNTRY_CONFIG)
    .map((route) => route.replace(/^\//, ''))
    .filter((slug) => !fs.existsSync(path.join(process.cwd(), 'app', slug)))
    .map((country) => ({ country }))
}

export default function CountryLayout({ children }: { children: ReactNode }) {
  return <>{children}</>
}
