import { fillStats } from '@/lib/company-stats'
import type { Metadata } from 'next'
import { ReactNode } from 'react'
import { generateMetadata as genMeta } from '@/lib/seo'
import eorDataRaw from '@/data/eor.json'
const eorData = fillStats(eorDataRaw)
export const metadata: Metadata = genMeta({
  title: eorData.metadata.title,
  description: eorData.metadata.description,
  path: '/employer-of-record',
  image: eorData.metadata.openGraph?.images?.[0]?.url,
})

export default function EmployerOfRecordLayout({ children }: { children: ReactNode }) {
  return <>{children}</>
}
