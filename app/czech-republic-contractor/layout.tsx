import type { Metadata } from 'next'
import { ReactNode } from 'react'
import { generateMetadata as genMeta } from '@/lib/seo'
import { buildPageSchemaGraph, buildServiceSchema, buildFaqSchema } from '@/lib/schema'
import { JsonLd } from '@/components/seo/JsonLd'
import czechRepublicContractorData from '@/data/czech-republic-contractor.json'

const data = czechRepublicContractorData as {
  metadata: { title: string; description: string }
  faqs: { title: string; subtitle: string; items: { question: string; answer: string }[] }
}

const title = data.metadata.title
const description = data.metadata.description

export const metadata: Metadata = genMeta({
  title,
  description,
  path: '/czech-republic-contractor',
  image: '/assets/logo-dark.svg',
})

const czechRepublicContractorPageSchema = buildPageSchemaGraph([
  ...buildServiceSchema({
    path: '/czech-republic-contractor',
    name: title,
    description,
    serviceType: 'Czech Republic Contractor Management',
    pageNameForBreadcrumb: 'Czech Republic Contractor',
    hasFaq: true,
  }),
  ...buildFaqSchema({
    path: '/czech-republic-contractor',
    faq: data.faqs.items,
    name: data.faqs.title,
    description: data.faqs.subtitle,
  }),
])

export default function CzechRepublicContractorLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <JsonLd data={czechRepublicContractorPageSchema} />
      {children}
    </>
  )
}
