import type { Metadata } from 'next'
import { ReactNode } from 'react'
import { generateMetadata as genMeta } from '@/lib/seo'
import { buildPageSchemaGraph, buildWebPageSchema, buildFaqSchema } from '@/lib/schema'
import { JsonLd } from '@/components/seo/JsonLd'

export const metadata: Metadata = genMeta({
  title: 'Global Referral Programme | Jackson & Frank',
  description:
    'One introduction can open a world of opportunities. Connect businesses with Jackson & Frank, help make international careers possible, and earn up to €1,800 for every qualifying referral.',
  path: '/global-referral-programme',
  noIndex: true,
})

const faqItems = [
  {
    question: 'Who can participate?',
    answer:
      'Individuals invited to participate in the programme, subject to the programme terms.',
  },
  {
    question: 'When will I receive my reward?',
    answer:
      '€600 when your referral becomes a qualifying Jackson & Frank client, plus €1,200 after six months of active cooperation, subject to the programme conditions.',
  },
  {
    question: 'Can I refer more than one company?',
    answer: 'You can submit multiple referrals, subject to the programme terms.',
  },
  {
    question: "What if I don't know which services the company needs?",
    answer:
      "That's absolutely fine. Our team will help identify the right solution.",
  },
  {
    question: 'Can I refer a company without accepting a reward?',
    answer:
      'Absolutely. We welcome introductions from people who share our vision of removing barriers to international careers.',
  },
]

const pageSchema = buildPageSchemaGraph([
  ...buildWebPageSchema({
    path: '/global-referral-programme',
    name: 'Global Referral Programme | Jackson & Frank',
    description:
      'Connect businesses with Jackson & Frank and earn up to €1,800 for every qualifying referral.',
    pageNameForBreadcrumb: 'Global Referral Programme',
  }),
  ...buildFaqSchema({
    path: '/global-referral-programme',
    faq: faqItems,
  }),
])

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <JsonLd data={pageSchema} />
      {children}
    </>
  )
}
