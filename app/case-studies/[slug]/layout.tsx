import { fillStats } from '@/lib/company-stats'
import type { Metadata } from 'next'
import { ReactNode } from 'react'
import { generateMetadata as genMeta } from '@/lib/seo'
import caseDataRaw from '@/data/case-studies.json'
const caseData = fillStats(caseDataRaw)
interface CaseStudy {
  slug: string
  title: string
  excerpt?: string
  // Optional SEO description; falls back to the card excerpt
  metaDescription?: string
  image?: string
  date?: string
}

// Case studies come from a static JSON file, so the full slug list is known at
// build time. Any other slug (e.g. the removed /case-studies/tech-expansion-*
// pages) returns a real 404 instead of a 200 "not found" screen rendered by the
// client page, which Google reports as a soft 404.
export const dynamicParams = false

export function generateStaticParams() {
  return (caseData.caseStudies as CaseStudy[]).map((c) => ({ slug: c.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const study = (caseData.caseStudies as CaseStudy[]).find((c) => c.slug === slug)

  if (!study) {
    return genMeta({
      title: 'Case study not found',
      path: `/case-studies/${slug}`,
      noIndex: true,
      absoluteTitle: true,
    })
  }

  return genMeta({
    title: study.title,
    description: study.metaDescription || study.excerpt,
    path: `/case-studies/${slug}`,
    image: study.image,
    type: 'article',
    publishedTime: study.date,
    absoluteTitle: true,
  })
}

export default function CaseStudySlugLayout({ children }: { children: ReactNode }) {
  return <>{children}</>
}
