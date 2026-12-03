import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'
import MoreEvents from '@/components/sections/MoreEvents'
import ev from '@/data/ciie-2026-compliance-roundtable.json'
import { generateMetadata as genMeta } from '@/lib/seo'
import { JsonLd } from '@/components/seo/JsonLd'
import { buildPageSchemaGraph, buildWebPageSchema, ORGANIZATION_ID } from '@/lib/schema'
import { SITE_CONFIG } from '@/lib/constants'

const PATH = ev.metadata.path
const PAGE_URL = `${SITE_CONFIG.url}${PATH}`

export const metadata: Metadata = genMeta({
  title: ev.metadata.title,
  description: ev.metadata.description,
  path: PATH,
  image: ev.metadata.image,
  type: 'article',
  publishedTime: ev.metadata.date,
  articleSection: 'Press release',
})

const eventSchema = {
  '@type': 'Event',
  '@id': `${PAGE_URL}#event`,
  name: 'Compliance for Global Expansion - One-Stop Global Services at CIIE',
  description: ev.intro.paragraphs[1],
  startDate: ev.metadata.date,
  endDate: ev.metadata.date,
  eventStatus: 'https://schema.org/EventScheduled',
  eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
  image: `${SITE_CONFIG.url}${ev.metadata.image}`,
  url: PAGE_URL,
  location: {
    '@type': 'Place',
    name: 'National Exhibition and Convention Center (Shanghai)',
    address: { '@type': 'PostalAddress', addressLocality: 'Shanghai', addressCountry: 'CN' },
  },
  organizer: [
    { '@type': 'Organization', name: 'China International Import Expo Bureau' },
    { '@type': 'Organization', name: 'National Exhibition and Convention Center (Shanghai)' },
  ],
  performer: [
    { '@type': 'Person', name: 'Pawel Michalkiewicz', jobTitle: 'Founder and Managing Partner', worksFor: { '@id': ORGANIZATION_ID } },
    { '@type': 'Person', name: 'Catrina Yang', worksFor: { '@id': ORGANIZATION_ID } },
  ],
}

type Img = { src: string; alt: string; width: number; height: number }

// Full-size, high-quality webp served as-is at its natural aspect ratio.
function Photo({ img, priority }: { img: Img; priority?: boolean }) {
  return (
    <Image
      src={img.src}
      alt={img.alt}
      width={img.width}
      height={img.height}
      unoptimized
      priority={priority}
      style={{ width: '100%', height: 'auto', display: 'block' }}
    />
  )
}

type Section = {
  number: string
  title: string
  paragraphs: string[]
  highlight?: string
  questions?: string[]
  services?: { title: string; text: string }[]
  after?: string[]
  image?: Img
}

export default function CiieComplianceRoundtablePage() {
  const sections = ev.sections as Section[]
  return (
    <>
      <JsonLd
        data={buildPageSchemaGraph([
          ...buildWebPageSchema({
            path: PATH,
            name: ev.metadata.title,
            description: ev.metadata.description,
            pageNameForBreadcrumb: ev.metadata.breadcrumbName,
            // /resources and /resources/events are not pages, so the trail goes through /events
            breadcrumbTrail: [{ name: 'Events', url: '/events' }],
          }),
          eventSchema,
        ])}
      />
      <style>{`
.cr-hero{position:relative;left:50%;right:50%;margin-left:-50vw;margin-right:-50vw;margin-top:-70px;width:100vw;box-sizing:border-box;padding:150px 0 88px;background:#0E0F3B;color:#fff;overflow:hidden}
.cr-hero::before{content:'';position:absolute;inset:0;background:radial-gradient(circle at top right,rgba(9,64,123,0.45),transparent 60%);pointer-events:none}
.cr-hero-inner{position:relative;z-index:1;display:grid;grid-template-columns:1fr 1fr;gap:56px;align-items:center}
.cr-hero-tag{display:inline-block;color:var(--accent-sky,#7FCDEE);background:rgba(127,205,238,0.1);border:1px solid rgba(127,205,238,0.2);padding:6px 16px;border-radius:999px;font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;margin-bottom:24px}
.cr-hero h1{font-family:var(--serif);font-size:clamp(30px,4vw,46px);line-height:1.12;letter-spacing:-0.01em;margin:0 0 28px;color:#fff}
.cr-hero h1 span{display:block;color:var(--accent-warm,#F7931E)}
.cr-facts{display:flex;flex-wrap:wrap;gap:12px 32px;margin:0;padding:24px 0 0;border-top:1px solid rgba(255,255,255,0.15)}
.cr-facts dt{font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:rgba(255,255,255,0.6);margin-bottom:4px}
.cr-facts dd{margin:0;font-size:15px;font-weight:600;color:#fff}
.cr-hero-photo,.cr-photo{border-radius:var(--radius-lg);overflow:hidden}
.cr-hero-photo{box-shadow:0 24px 60px rgba(0,0,0,0.35)}

.cr-prose p{font-size:16px;line-height:1.75;color:var(--ink-soft);margin:0 0 18px}
.cr-split{display:grid;grid-template-columns:1.5fr 0.7fr;gap:56px;align-items:start}
.cr-split.flip{grid-template-columns:0.7fr 1.5fr}
.cr-num{display:block;font-family:var(--serif);font-size:44px;line-height:1;color:var(--accent-warm);margin-bottom:12px}
.cr-h2{font-family:var(--serif);font-size:clamp(24px,3vw,34px);line-height:1.2;margin:0 0 20px;color:var(--ink)}
.cr-highlight{margin:8px 0 26px;padding:22px 26px;border-left:4px solid var(--accent-warm);background:var(--accent-soft);border-radius:0 var(--radius) var(--radius) 0;font-family:var(--serif);font-size:clamp(18px,2vw,21px);line-height:1.5;color:var(--ink)}
.cr-questions{list-style:none;margin:0 0 24px;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:14px}
.cr-questions li{padding:18px 20px;background:var(--bg-card);border:1px solid var(--border);border-left:4px solid var(--accent);border-radius:var(--radius);font-size:15px;line-height:1.55;color:var(--ink)}
.cr-services{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin:0 0 28px}
.cr-service{padding:22px;background:var(--bg-card);border:1px solid var(--border);border-top:3px solid var(--accent-warm);border-radius:var(--radius)}
.cr-service h3{font-size:16px;font-weight:600;margin:0 0 8px;color:var(--ink)}
.cr-service p{font-size:14px;line-height:1.6;color:var(--ink-soft);margin:0}
.cr-band{background:#f4f6f9;border-radius:28px;padding:56px}
.cr-wide{margin-top:16px}
.cr-cta{position:relative;overflow:hidden;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:28px;background:#0E0F3B;color:#fff;border-radius:28px;padding:56px}
.cr-cta::before{content:'';position:absolute;inset:0;background:radial-gradient(circle at 0% 0%,rgba(9,64,123,0.75),transparent 55%),radial-gradient(circle at 100% 100%,rgba(247,147,30,0.18),transparent 45%);pointer-events:none}
.cr-cta > *{position:relative;z-index:1}
.cr-cta h2{font-family:var(--serif);font-size:clamp(26px,3.4vw,40px);line-height:1.1;margin:0 0 10px;color:#fff}
.cr-cta h2 span{color:var(--accent-warm);font-style:italic}
.cr-cta p{font-size:16px;line-height:1.65;color:rgba(255,255,255,0.8);margin:0;max-width:560px}
.cr-cta-buttons{display:flex;flex-wrap:wrap;gap:12px}
.cr-cta-primary,.cr-cta-secondary{display:inline-flex;align-items:center;padding:14px 26px;border-radius:999px;font-size:15px;font-weight:600;text-decoration:none;transition:all 0.25s}
.cr-cta-primary{background:#F7931E;color:#fff;box-shadow:0 6px 20px rgba(247,147,30,0.35)}
.cr-cta-primary:hover{background:#e07d10;transform:translateY(-2px)}
.cr-cta-secondary{border:1px solid rgba(255,255,255,0.45);color:#fff}
.cr-cta-secondary:hover{background:#fff;color:#0E0F3B;transform:translateY(-2px)}
@media(max-width:700px){.cr-cta{padding:40px 24px;border-radius:22px}}

@media(max-width:900px){
  .cr-hero{padding:120px 0 64px}
  .cr-hero-inner,.cr-split,.cr-split.flip{grid-template-columns:1fr;gap:32px}
  .cr-split .cr-photo{max-width:420px}
  .cr-services{grid-template-columns:1fr 1fr}
  .cr-band{padding:32px 20px;border-radius:22px}
  /* Phone: light hero instead of a long navy block */
  .cr-hero{background:linear-gradient(180deg,var(--accent-soft) 0%,var(--bg) 100%);color:var(--ink);padding:104px 0 32px}
  .cr-hero::before{background:radial-gradient(circle at 100% 0%,rgba(127,205,238,0.28),transparent 55%)}
  .cr-hero h1{color:var(--ink);font-size:clamp(26px,7vw,34px)}
  .cr-hero h1 span{color:#E07D10}
  .cr-hero-tag{color:var(--accent);background:var(--accent-soft);border-color:rgba(9,64,123,0.15);margin-bottom:16px}
  .cr-hero-intro{color:var(--ink-soft);font-size:15px}
  .cr-facts{border-top-color:var(--border)}
  .cr-facts dt{color:var(--ink-muted)}
  .cr-facts dd{color:var(--ink)}
  .cr-hero-photo{box-shadow:0 12px 30px rgba(14,15,59,0.15)}
  .cr-hero-inner{gap:24px}
  /* Phone: text first, then the photo */
  .cr-split .cr-photo{order:2}
}
@media(max-width:600px){
  .cr-questions,.cr-services{grid-template-columns:1fr}
}
      `}</style>

      <header className="cr-hero">
        <div className="container cr-hero-inner">
          <div>
            <span className="cr-hero-tag">{ev.hero.tag}</span>
            <h1>
              {ev.hero.titleLead} <span>{ev.hero.titleAccent}</span>
            </h1>
            <dl className="cr-facts">
              {ev.hero.facts.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="cr-hero-photo">
            <Photo img={ev.hero.image} priority />
          </div>
        </div>
      </header>

      <div className="home-content-scale">
        <section className="section container">
          <div className="cr-split">
            <div className="cr-prose">
              {ev.intro.paragraphs.map((p) => (
                <p key={p.slice(0, 32)}>{p}</p>
              ))}
            </div>
            <div className="cr-photo">
              <Photo img={ev.intro.image} />
            </div>
          </div>
        </section>

        {sections.map((s, i) => {
          const body = (
            <div className="cr-prose">
              <span className="cr-num">{s.number}</span>
              <h2 className="cr-h2">{s.title}</h2>
              {s.paragraphs.map((p) => (
                <p key={p.slice(0, 32)}>{p}</p>
              ))}
              {s.questions && (
                <ul className="cr-questions">
                  {s.questions.map((q) => (
                    <li key={q}>{q}</li>
                  ))}
                </ul>
              )}
              {s.services && (
                <div className="cr-services">
                  {s.services.map((sv) => (
                    <div key={sv.title} className="cr-service">
                      <h3>{sv.title}</h3>
                      <p>{sv.text}</p>
                    </div>
                  ))}
                </div>
              )}
              {s.highlight && <p className="cr-highlight">{s.highlight}</p>}
              {s.after?.map((p) => (
                <p key={p.slice(0, 32)}>{p}</p>
              ))}
            </div>
          )
          return (
            <section key={s.number} className="section container">
              {s.image && s.image.width > s.image.height ? (
                // Landscape photo: full width under the text, not squeezed into the side column
                <>
                  <div style={{ maxWidth: 900 }}>{body}</div>
                  <div className="cr-photo cr-wide">
                    <Photo img={s.image} />
                  </div>
                </>
              ) : s.image ? (
                <div className={`cr-split${i % 2 === 0 ? ' flip' : ''}`}>
                  {i % 2 === 0 && (
                    <div className="cr-photo">
                      <Photo img={s.image} />
                    </div>
                  )}
                  {body}
                  {i % 2 !== 0 && (
                    <div className="cr-photo">
                      <Photo img={s.image} />
                    </div>
                  )}
                </div>
              ) : s.services ? (
                <div className="cr-band">{body}</div>
              ) : (
                <div style={{ maxWidth: 900 }}>{body}</div>
              )}
            </section>
          )
        })}

        <section className="section container">
          <div className="cr-cta">
            <div>
              <h2>
                Ready to grow <span>across borders?</span>
              </h2>
              <p>Talk to the Jackson &amp; Frank team about hiring, payroll, global mobility and compliance in new markets.</p>
            </div>
            <div className="cr-cta-buttons">
              <Link href="/contact" className="cr-cta-primary">
                Contact us
              </Link>
              <Link href="/events" className="cr-cta-secondary">
                All events &amp; press releases
              </Link>
            </div>
          </div>
        </section>

        <section className="section container">
          <MoreEvents currentHref={PATH} />
        </section>
      </div>
    </>
  )
}
