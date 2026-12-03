import type { Metadata } from 'next'
import Link from 'next/link'
import { BaseSchema } from '@/components/seo/BaseSchema'
import { generateMetadata as genMeta } from '@/lib/seo'

export const metadata: Metadata = genMeta({
  title: 'Thank you | Jackson & Frank',
  description: 'We have received your details and will be in touch within 24 hours with a clear eligibility assessment.',
  path: '/thank-you',
  // Conversion / thank-you page — kept out of organic search.
  noIndex: true,
})

// Spacing, sizing and centering are inline on purpose: the unlayered global
// `* { margin: 0; padding: 0 }` reset in src/styles/global.css overrides
// Tailwind v4's layered margin/padding utilities, and the global h1 rule
// overrides its text-size utilities.
export default function ThankYouPage() {
  return (
    <section
      className="min-h-[70vh] flex items-center justify-center bg-[#0F1F3D] text-white"
      style={{ padding: '96px 16px' }}
    >
      <BaseSchema />
      <div className="text-center" style={{ maxWidth: 640, width: '100%', marginInline: 'auto' }}>
        <div
          className="rounded-full bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center"
          style={{ width: 72, height: 72, margin: '0 auto 28px' }}
        >
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </div>
        <h1
          className="font-extrabold"
          style={{ fontSize: 'clamp(32px, 5vw, 44px)', lineHeight: 1.2, margin: '0 0 20px' }}
        >
          We&apos;ve received your details.
        </h1>
        <p
          className="text-slate-300 text-base sm:text-lg"
          style={{ lineHeight: 1.7, margin: '0 auto 36px', maxWidth: 560 }}
        >
          You&apos;ll hear from us within 24 hours with a clear eligibility assessment and next steps. Check your inbox, including spam, just in case.
        </p>
        <Link
          href="/"
          className="inline-block bg-[#F7931E] hover:bg-[#e07d10] text-white font-bold rounded-lg transition-colors"
          style={{ padding: '14px 32px' }}
        >
          Back to homepage
        </Link>
      </div>
    </section>
  )
}
