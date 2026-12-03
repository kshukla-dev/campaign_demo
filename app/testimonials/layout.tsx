import { fillStats } from '@/lib/company-stats'
import type { Metadata } from 'next'
import { ReactNode } from 'react'
import { generateMetadata as genMeta } from '@/lib/seo'
import { JsonLd } from '@/components/seo/JsonLd'
import { buildPageSchemaGraph, buildWebPageSchema } from '@/lib/schema'
import tpRaw from '@/data/testimonials-page.json'
const tp = fillStats(tpRaw)
export const metadata: Metadata = genMeta({
  title: tp.metadata.title,
  description: tp.metadata.description,
  path: '/testimonials',
})

export default function TestimonialsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <JsonLd
        data={buildPageSchemaGraph(
          buildWebPageSchema({
            path: '/testimonials',
            name: tp.metadata.title,
            description: tp.metadata.description,
            pageNameForBreadcrumb: 'Testimonials',
          })
        )}
      />
      {children}
    </>
  )
}
