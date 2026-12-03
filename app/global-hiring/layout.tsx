import { COMPANY_STATS } from '@/lib/company-stats'
import type { Metadata } from 'next'
import { ReactNode } from 'react'
import { generateMetadata as genMeta } from '@/lib/seo'
import { JsonLd } from '@/components/seo/JsonLd'
import { buildPageSchemaGraph, buildWebPageSchema } from '@/lib/schema'

const TITLE = 'Global Offices - Our Presence Worldwide'
const DESCRIPTION = `Explore Jackson & Frank's global offices and owned entities across ${COMPANY_STATS.ownedMarkets} countries. Local compliance, payroll, and benefits handled under one roof.`

export const metadata: Metadata = genMeta({
  title: TITLE,
  description: DESCRIPTION,
  path: '/global-hiring',
})

export default function GlobalHiringLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <JsonLd
        data={buildPageSchemaGraph(
          buildWebPageSchema({
            path: '/global-hiring',
            name: TITLE,
            description: DESCRIPTION,
            pageNameForBreadcrumb: 'Global offices',
          })
        )}
      />
      {children}
    </>
  )
}
