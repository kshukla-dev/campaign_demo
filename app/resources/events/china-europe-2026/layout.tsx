import type { Metadata } from 'next'
import { generateMetadata as genMeta } from '@/lib/seo'
import { JsonLd } from '@/components/seo/JsonLd'
import { buildPageSchemaGraph, buildWebPageSchema } from '@/lib/schema'
import ev from '@/data/china-europe-event.json'

export const metadata: Metadata = genMeta({
  title: ev.metadata.title,
  description: ev.metadata.description,
  path: '/resources/events/china-europe-2026',
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* /resources and /resources/events are not pages, so the trail goes through /events */}
      <JsonLd
        data={buildPageSchemaGraph(
          buildWebPageSchema({
            path: '/resources/events/china-europe-2026',
            name: ev.metadata.title,
            description: ev.metadata.description,
            pageNameForBreadcrumb: 'China to Europe 2026',
            breadcrumbTrail: [{ name: 'Events', url: '/events' }],
          })
        )}
      />
      {children}
    </>
  )
}
