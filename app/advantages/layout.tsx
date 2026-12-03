import { fillStats } from '@/lib/company-stats'
import type { Metadata } from 'next'
import { ReactNode } from 'react'
import { generateMetadata as genMeta } from '@/lib/seo'
import advantagesRaw from '@/data/advantages.json'
const advantages = fillStats(advantagesRaw)
export const metadata: Metadata = genMeta({
  title: advantages.metadata.title,
  description: advantages.metadata.description,
  path: '/advantages',
  image: advantages.metadata.openGraph?.images?.[0]?.url,
})

export default function AdvantagesLayout({ children }: { children: ReactNode }) {
  return <>{children}</>
}
