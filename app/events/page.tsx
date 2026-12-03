import Link from 'next/link'
import type { Metadata } from 'next'
import eventsData from '@/data/events.json'
import { generateMetadata as genMeta } from '@/lib/seo'
import { JsonLd } from '@/components/seo/JsonLd'
import { buildPageSchemaGraph, buildWebPageSchema } from '@/lib/schema'
import EventsGrid, { type EventItem } from './EventsGrid'

const DESCRIPTION = eventsData.metadata.description

export const metadata: Metadata = genMeta({
  title: eventsData.metadata.title,
  description: DESCRIPTION,
  path: '/events',
})

// Newest first
const events: EventItem[] = [...eventsData.events].sort(
  (a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
)

export default function EventsPage() {
  return (
    <>
      <JsonLd
        data={buildPageSchemaGraph([
          ...buildWebPageSchema({
            path: '/events',
            name: eventsData.metadata.title,
            description: DESCRIPTION,
            pageType: 'CollectionPage',
          }),
        ])}
      />
      <style>{`
        .evh-hero{padding:40px 0 8px;text-align:center}
        .evh-hero .section-title{margin:0 auto 16px;max-width:760px}
        .evh-hero p{font-size:17px;line-height:1.65;color:var(--ink-soft);max-width:600px;margin:0 auto}

        .evh-filters{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin:0 0 40px}
        .evh-filter{display:inline-flex;align-items:center;gap:8px;padding:10px 18px;border-radius:999px;border:1px solid var(--border);background:var(--bg-card);color:var(--ink);font:inherit;font-size:14px;font-weight:500;cursor:pointer;transition:all 0.2s}
        .evh-filter:hover{border-color:var(--accent)}
        .evh-filter.is-active{background:var(--ink);border-color:var(--ink);color:var(--bg)}
        .evh-count{font-size:12px;min-width:22px;padding:1px 7px;border-radius:999px;background:var(--accent-soft);color:inherit}
        .evh-filter.is-active .evh-count{background:rgba(255,255,255,0.18)}

        .evh-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:28px}
        .evh-card{display:flex;flex-direction:column;background:var(--bg-card);border:1px solid var(--border);border-radius:var(--radius-lg);overflow:hidden;text-decoration:none;color:var(--ink);transition:transform 0.25s,box-shadow 0.25s,border-color 0.25s}
        .evh-card:hover{transform:translateY(-4px);box-shadow:0 18px 40px rgba(14,15,59,0.12);border-color:transparent}
        .evh-media{position:relative;aspect-ratio:3/2;background:#0E0F3B;overflow:hidden}
        .evh-media img{object-fit:contain}
        .evh-cat{position:absolute;left:16px;top:16px;padding:6px 12px;border-radius:999px;background:rgba(255,255,255,0.95);color:#0E0F3B;font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase}
        .evh-body{display:flex;flex-direction:column;flex:1;padding:24px}
        .evh-meta{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;font-size:13px;color:var(--ink-muted);margin-bottom:12px}
        .evh-sep{width:4px;height:4px;border-radius:50%;background:var(--border)}
        .evh-body h2{font-family:var(--serif);font-size:22px;font-weight:500;line-height:1.25;margin:0 0 10px;color:var(--ink)}
        .evh-body p{font-size:14px;line-height:1.65;color:var(--ink-soft);margin:0 0 20px;flex:1}
        .evh-more{font-size:14px;font-weight:600;color:var(--accent-warm)}
        .evh-card:hover .evh-more{text-decoration:underline;text-underline-offset:4px}
        .evh-empty{text-align:center;color:var(--ink-muted);padding:40px 0}

        .evh-cta{position:relative;overflow:hidden;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:28px;background:#0E0F3B;color:#fff;border-radius:28px;padding:56px}
        .evh-cta::before{content:'';position:absolute;inset:0;background:radial-gradient(circle at 0% 0%,rgba(9,64,123,0.75),transparent 55%),radial-gradient(circle at 100% 100%,rgba(247,147,30,0.18),transparent 45%);pointer-events:none}
        .evh-cta > *{position:relative;z-index:1}
        .evh-cta h2{font-family:var(--serif);font-size:clamp(26px,3.4vw,40px);line-height:1.1;margin:0 0 10px;color:#fff}
        .evh-cta h2 span{color:var(--accent-warm);font-style:italic}
        .evh-cta p{font-size:16px;line-height:1.65;color:rgba(255,255,255,0.8);margin:0;max-width:560px}
        .evh-cta-buttons{display:flex;flex-wrap:wrap;gap:12px}
        .evh-cta-primary,.evh-cta-secondary{display:inline-flex;align-items:center;padding:14px 26px;border-radius:999px;font-size:15px;font-weight:600;text-decoration:none;transition:all 0.25s}
        .evh-cta-primary{background:#F7931E;color:#fff;box-shadow:0 6px 20px rgba(247,147,30,0.35)}
        .evh-cta-primary:hover{background:#e07d10;transform:translateY(-2px)}
        .evh-cta-secondary{border:1px solid rgba(255,255,255,0.45);color:#fff}
        .evh-cta-secondary:hover{background:#fff;color:#0E0F3B;transform:translateY(-2px)}

        @media(max-width:1100px){.evh-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
        @media(max-width:700px){.evh-hero{padding-top:24px}.evh-grid{grid-template-columns:1fr}.evh-cta{padding:40px 24px;border-radius:22px}}
      `}</style>

      <header className="container evh-hero">
        <span className="tag">Resources</span>
        <h1 className="section-title">
          Events &amp; <em>press releases</em>
        </h1>
        <p>{DESCRIPTION}</p>
      </header>

      <div className="home-content-scale">
        <section className="section container">
          <EventsGrid events={events} categories={eventsData.categories} />
        </section>

        <section className="section container">
          <div className="evh-cta">
            <div>
              <h2>
                Want to meet us at our <span>next event?</span>
              </h2>
              <p>Talk to our team about upcoming conferences, workshops and speaking opportunities, or how we can support your global expansion.</p>
            </div>
            <div className="evh-cta-buttons">
              <Link href="/contact" className="evh-cta-primary">
                Get in touch
              </Link>
              <Link href="/blog" className="evh-cta-secondary">
                Read the blog
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  )
}
