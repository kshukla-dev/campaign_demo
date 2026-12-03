import type { Metadata } from 'next'
import { ReactNode } from 'react'
import { generateMetadata as genMeta } from '@/lib/seo'
import { buildPageSchemaGraph, buildWebPageSchema } from '@/lib/schema'
import { JsonLd } from '@/components/seo/JsonLd'

// Distinct from the /germany campaign landing page: this is the in-depth
// Germany EOR guide (employment laws, benefits, costs, payroll, comparison,
// 2026 statistics). It has its own canonical so it can be indexed on its own
// URL rather than pointing at /germany.
const title = 'Germany EOR Guide 2026: Employment Laws, Costs & Benefits'
const description = "Guide to hiring in Germany via an Employer of Record: 2026 employment laws, payroll taxes, statutory benefits, costs and compliant onboarding in 2-3 days."

export const metadata: Metadata = genMeta({
  title,
  description,
  path: '/germany-country',
})

const germanyPageSchema = buildPageSchemaGraph(
  buildWebPageSchema({
    path: '/germany-country',
    name: title,
    description,
    pageNameForBreadcrumb: 'Germany EOR Guide',
  })
)

export default function GermanyLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <JsonLd data={germanyPageSchema} />
      {children}
    </>
  )
}
