import type { Metadata } from 'next'
import { ReactNode } from 'react'
import { generateMetadata as genMeta } from '@/lib/seo'
import { buildPageSchemaGraph, buildServiceSchema, buildFaqSchema } from '@/lib/schema'
import { JsonLd } from '@/components/seo/JsonLd'
import italyContractorData from '@/data/italy-contractor.json'

const data = italyContractorData as {
  metadata: { title: string; description: string }
  faqs: { title: string; subtitle: string; items: { question: string; answer: string }[] }
}

const title = data.metadata.title
const description = data.metadata.description

export const metadata: Metadata = genMeta({
  title,
  description,
  path: '/italy-contractor',
  image: '/assets/logo-dark.svg',
})

const italyContractorPageSchema = buildPageSchemaGraph([
  ...buildServiceSchema({
    path: '/italy-contractor',
    name: title,
    description,
    serviceType: 'Italy Contractor Management',
    pageNameForBreadcrumb: 'Italy Contractor',
    hasFaq: true,
  }),
  ...buildFaqSchema({
    path: '/italy-contractor',
    faq: data.faqs.items,
    name: data.faqs.title,
    description: data.faqs.subtitle,
  }),
])

export default function ItalyContractorLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <JsonLd data={italyContractorPageSchema} />
      {children}
    </>
  )
}
