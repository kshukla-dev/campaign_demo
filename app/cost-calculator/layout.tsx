import { fillStats } from '@/lib/company-stats'
import type { Metadata } from 'next'
import { ReactNode } from 'react'
import { generateMetadata as genMeta } from '@/lib/seo'
import ccRaw from '@/data/cost-calculator.json'
const cc = fillStats(ccRaw)
export const metadata: Metadata = genMeta({
  title: 'Employment cost calculator | Jackson & Frank',
  description: cc.hero.description,
  path: '/cost-calculator',
})

export default function CostCalculatorLayout({ children }: { children: ReactNode }) {
  return <>{children}</>
}
