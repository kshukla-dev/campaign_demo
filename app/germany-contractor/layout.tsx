import type { Metadata } from 'next'
import { ReactNode } from 'react'
import { generateMetadata as genMeta } from '@/lib/seo'
import { buildPageSchemaGraph, buildServiceSchema, buildFaqSchema } from '@/lib/schema'
import { JsonLd } from '@/components/seo/JsonLd'
import germanyContractorData from '@/data/germany-contractor.json'

const data = germanyContractorData as {
  metadata: { title: string; description: string }
  faqs: { title: string; subtitle: string; items: { question: string; answer: string }[] }
}

const title = data.metadata.title
const description = data.metadata.description

export const metadata: Metadata = genMeta({
  title,
  description,
  path: '/germany-contractor',
  image: '/assets/logo-dark.svg',
})

const germanyContractorPageSchema = buildPageSchemaGraph([
  ...buildServiceSchema({
    path: '/germany-contractor',
    name: title,
    description,
    serviceType: 'Germany Contractor Management',
    pageNameForBreadcrumb: 'Germany Contractor',
    hasFaq: true,
  }),
  ...buildFaqSchema({
    path: '/germany-contractor',
    faq: data.faqs.items,
    name: data.faqs.title,
    description: data.faqs.subtitle,
  }),
])

export default function GermanyContractorLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <JsonLd data={germanyContractorPageSchema} />
      {children}
    </>
  )
}
