import Image from 'next/image'
import Link from 'next/link'
import MoreEvents from '@/components/sections/MoreEvents'
import type { Metadata } from 'next'
import ev from '@/data/shanghai-conference-2026-event.json'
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
  articleSection: 'Events',
})

const eventSchema = {
  '@type': 'Event',
  '@id': `${PAGE_URL}#event`,
  name: 'Shanghai Conference on International Business Cooperation',
  description: ev.overview.paragraphs[2],
  startDate: ev.metadata.date,
  endDate: ev.metadata.date,
  eventStatus: 'https://schema.org/EventScheduled',
  eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
  image: `${SITE_CONFIG.url}${ev.metadata.image}`,
  url: PAGE_URL,
  location: {
    '@type': 'Place',
    name: 'Global Harbor',
    address: { '@type': 'PostalAddress', addressLocality: 'Shanghai', addressCountry: 'CN' },
  },
  organizer: { '@type': 'GovernmentOrganization', name: "Changning District People's Government" },
  performer: {
    '@type': 'Person',
    name: ev.speaker.name,
    jobTitle: 'Global HR Expert',
    worksFor: { '@id': ORGANIZATION_ID },
  },
  sponsor: { '@id': ORGANIZATION_ID },
}

export default function ShanghaiConference2026Page() {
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
.sh-hero{position:relative;left:50%;right:50%;margin-left:-50vw;margin-right:-50vw;margin-top:-70px;width:100vw;box-sizing:border-box;padding:150px 0 88px;background:#0E0F3B;color:#fff;overflow:hidden}
.sh-hero::before{content:'';position:absolute;inset:0;background:radial-gradient(circle at top right,rgba(9,64,123,0.45),transparent 60%);pointer-events:none}
.sh-hero-inner{position:relative;z-index:1;display:grid;grid-template-columns:1fr 1fr;gap:56px;align-items:center}
.sh-hero-tag{display:inline-block;color:var(--accent-sky,#7FCDEE);background:rgba(127,205,238,0.1);border:1px solid rgba(127,205,238,0.2);padding:6px 16px;border-radius:999px;font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;margin-bottom:24px}
.sh-hero h1{font-family:var(--serif);font-size:clamp(30px,4vw,48px);line-height:1.1;letter-spacing:-0.01em;margin:0 0 20px;color:#fff}
.sh-hero h1 span{display:block;color:var(--accent-warm,#F7931E)}
.sh-hero-intro{font-size:16px;line-height:1.65;color:rgba(255,255,255,0.85);margin:0 0 32px;max-width:560px}
.sh-facts{display:flex;flex-wrap:wrap;gap:12px 32px;margin:0;padding:24px 0 0;border-top:1px solid rgba(255,255,255,0.15)}
.sh-facts dt{font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:rgba(255,255,255,0.6);margin-bottom:4px}
.sh-facts dd{margin:0;font-size:15px;font-weight:600;color:#fff}
.sh-hero-photo{border-radius:var(--radius-lg);overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,0.35)}
.sh-hero-photo img{display:block;width:100%;height:auto}

.sh-overview{display:grid;grid-template-columns:1.25fr 0.75fr;gap:56px;align-items:start}
.sh-prose p{font-size:16px;line-height:1.75;color:var(--ink-soft);margin:0 0 18px}
.sh-organisers{background:var(--bg-card);border:1px solid var(--border);border-radius:var(--radius-lg);padding:28px}
.sh-organisers h3{font-size:13px;letter-spacing:0.12em;text-transform:uppercase;color:var(--ink-muted);margin:0 0 16px;font-weight:600}
.sh-organisers ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:16px}
.sh-organisers li span{display:block;font-size:11px;letter-spacing:0.1em;text-transform:uppercase;color:var(--accent-warm);font-weight:700;margin-bottom:2px}
.sh-organisers li{font-size:14px;line-height:1.5;color:var(--ink)}

.sh-speaker{display:grid;grid-template-columns:0.9fr 1.1fr;gap:56px;align-items:center;background:#f4f6f9;border-radius:var(--radius-lg);padding:40px}
.sh-speaker-photo{border-radius:var(--radius);overflow:hidden}
.sh-speaker-photo img{display:block;width:100%;height:auto}
.sh-speaker h2{font-family:var(--serif);font-size:clamp(26px,3vw,36px);line-height:1.15;margin:0 0 6px;color:var(--ink)}
.sh-speaker-role{font-size:15px;font-weight:600;color:var(--accent);margin:0 0 20px}
.sh-session{font-size:13px;color:var(--ink-muted);margin:0 0 16px}
.sh-session strong{color:var(--ink);font-weight:600}
.sh-speaker p.sh-summary{font-size:16px;line-height:1.75;color:var(--ink-soft);margin:0}

.sh-part{max-width:820px}
.sh-part + .sh-part{margin-top:64px}
.sh-part-label{display:inline-block;font-size:12px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:var(--accent-warm);margin-bottom:10px}
.sh-part h2{font-family:var(--serif);font-size:clamp(24px,3vw,34px);line-height:1.2;margin:0 0 20px;color:var(--ink)}

.sh-services{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:20px;margin-top:32px}
.sh-service{display:flex;flex-direction:column;background:var(--bg-card);border:1px solid var(--border);border-radius:var(--radius-lg);padding:24px;text-decoration:none;color:var(--ink);transition:border-color 0.2s,transform 0.2s}
.sh-service:hover{border-color:var(--accent-warm);transform:translateY(-2px)}
.sh-service h3{font-size:17px;font-weight:600;margin:0 0 10px;color:var(--ink)}
.sh-service p{font-size:14px;line-height:1.6;color:var(--ink-soft);margin:0 0 16px;flex:1}
.sh-service span{font-size:13px;font-weight:600;color:var(--accent)}
.sh-outlook{font-size:17px;line-height:1.75;color:var(--ink);margin:40px 0 0;max-width:820px;padding-left:20px;border-left:3px solid var(--accent-warm)}

.sh-group{margin:0}
.sh-group img{display:block;width:100%;height:auto;border-radius:var(--radius-lg)}

.sh-cta{position:relative;overflow:hidden;display:grid;grid-template-columns:1.15fr 0.85fr;gap:56px;align-items:center;background:#0E0F3B;color:#fff;border-radius:28px;padding:64px}
.sh-cta::before{content:'';position:absolute;inset:0;background:radial-gradient(circle at 0% 0%,rgba(9,64,123,0.75),transparent 55%),radial-gradient(circle at 100% 100%,rgba(247,147,30,0.18),transparent 45%);pointer-events:none}
.sh-cta > *{position:relative;z-index:1}
.sh-cta-tag{display:block;font-size:12px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:var(--accent-sky,#7FCDEE);margin-bottom:16px}
.sh-cta h2{font-family:var(--serif);font-size:clamp(30px,4vw,50px);line-height:1.08;letter-spacing:-0.01em;margin:0 0 18px;color:#fff}
.sh-cta h2 span{color:var(--accent-warm,#F7931E);font-style:italic}
.sh-cta-copy p{font-size:16px;line-height:1.7;color:rgba(255,255,255,0.8);margin:0 0 32px;max-width:520px}
.sh-cta-buttons{display:flex;flex-wrap:wrap;gap:12px}
.sh-cta-primary,.sh-cta-secondary{display:inline-flex;align-items:center;padding:14px 26px;border-radius:999px;font-size:15px;font-weight:600;text-decoration:none;transition:all 0.25s ease}
.sh-cta-primary{background:#F7931E;color:#fff;box-shadow:0 6px 20px rgba(247,147,30,0.35)}
.sh-cta-primary:hover{background:#e07d10;transform:translateY(-2px)}
.sh-cta-secondary{border:1px solid rgba(255,255,255,0.45);color:#fff}
.sh-cta-secondary:hover{background:#fff;color:#0E0F3B;transform:translateY(-2px)}
.sh-cta-list{list-style:none;margin:0;padding:28px;display:flex;flex-direction:column;gap:20px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);border-radius:var(--radius-lg)}
.sh-cta-list li{display:flex;gap:14px;align-items:flex-start}
.sh-cta-list svg{flex-shrink:0;margin-top:1px}
.sh-cta-list strong{display:block;font-size:15px;font-weight:600;color:#fff;margin-bottom:2px}
.sh-cta-list span{display:block;font-size:13px;line-height:1.55;color:rgba(255,255,255,0.7)}

@media(max-width:900px){
  .sh-hero{padding:120px 0 64px}
  .sh-hero-inner,.sh-overview,.sh-speaker,.sh-cta{grid-template-columns:1fr;gap:32px}
  .sh-speaker{padding:24px}
  .sh-cta{padding:40px 24px;border-radius:22px}
  /* Phone: light hero instead of a long navy block */
  .sh-hero{background:linear-gradient(180deg,var(--accent-soft) 0%,var(--bg) 100%);color:var(--ink);padding:104px 0 32px}
  .sh-hero::before{background:radial-gradient(circle at 100% 0%,rgba(127,205,238,0.28),transparent 55%)}
  .sh-hero h1{color:var(--ink);font-size:clamp(26px,7vw,34px)}
  .sh-hero h1 span{color:#E07D10}
  .sh-hero-tag{color:var(--accent);background:var(--accent-soft);border-color:rgba(9,64,123,0.15);margin-bottom:16px}
  .sh-hero-intro{color:var(--ink-soft);font-size:15px}
  .sh-facts{border-top-color:var(--border)}
  .sh-facts dt{color:var(--ink-muted)}
  .sh-facts dd{color:var(--ink)}
  .sh-hero-photo{box-shadow:0 12px 30px rgba(14,15,59,0.15)}
  .sh-hero-inner{gap:24px}
  /* Phone: text first, then the photo */
  .sh-speaker-photo{order:2}
}
      `}</style>

      <header className="sh-hero">
        <div className="container sh-hero-inner">
          <div>
            <span className="sh-hero-tag">{ev.hero.tag}</span>
            <h1>
              {ev.hero.titleLead} <span>{ev.hero.titleAccent}</span>
            </h1>
            <p className="sh-hero-intro">{ev.hero.intro}</p>
            <dl className="sh-facts">
              {ev.hero.facts.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="sh-hero-photo">
            <Image
              src={ev.hero.image.src}
              alt={ev.hero.image.alt}
              width={ev.hero.image.width}
              height={ev.hero.image.height}
              unoptimized
              style={{ width: '100%', height: 'auto' }}
              priority
            />
          </div>
        </div>
      </header>

      <div className="home-content-scale">
        <section className="section container">
          <div className="sh-overview">
            <div className="sh-prose">
              <span className="tag">{ev.overview.tag}</span>
              <h2 className="section-title">{ev.overview.title}</h2>
              {ev.overview.paragraphs.map((p) => (
                <p key={p.slice(0, 32)}>{p}</p>
              ))}
            </div>
            <aside className="sh-organisers">
              <h3>Hosts and organiser</h3>
              <ul>
                {ev.overview.organisers.map((o) => (
                  <li key={o.name}>
                    <span>{o.role}</span>
                    {o.name}
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </section>

        <section className="section container">
          <div className="sh-speaker">
            <div className="sh-speaker-photo">
              <Image
                src={ev.speaker.image.src}
                alt={ev.speaker.image.alt}
                width={ev.speaker.image.width}
                height={ev.speaker.image.height}
                unoptimized
                style={{ width: '100%', height: 'auto' }}
              />
            </div>
            <div>
              <span className="tag">On the panel</span>
              <h2>{ev.speaker.name}</h2>
              <p className="sh-speaker-role">{ev.speaker.role}</p>
              <p className="sh-session">
                Session: <strong>{ev.speaker.session}</strong>
              </p>
              <p className="sh-summary">{ev.speaker.summary}</p>
            </div>
          </div>
        </section>

        <section className="section container">
          {ev.parts.map((part, i) => (
            <article key={part.label} className="sh-part sh-prose">
              <span className="sh-part-label">{part.label}</span>
              <h2>{part.title}</h2>
              {part.paragraphs.map((p) => (
                <p key={p.slice(0, 32)}>{p}</p>
              ))}
              {i === ev.parts.length - 1 && (
                <div className="sh-services">
                  {ev.services.map((s) => (
                    <Link key={s.title} href={s.href} className="sh-service">
                      <h3>{s.title}</h3>
                      <p>{s.description}</p>
                      <span>Learn more</span>
                    </Link>
                  ))}
                </div>
              )}
            </article>
          ))}
          <p className="sh-outlook">{ev.outlook}</p>
        </section>

        <section className="section container">
          <figure className="sh-group">
            <Image
              src={ev.groupPhoto.src}
              alt={ev.groupPhoto.alt}
              width={ev.groupPhoto.width}
              height={ev.groupPhoto.height}
              unoptimized
              style={{ width: '100%', height: 'auto' }}
            />
          </figure>
        </section>
      </div>

      <div className="home-content-scale">
        <section className="section container">
          <div className="sh-cta">
            <div className="sh-cta-copy">
              <span className="sh-cta-tag">{ev.cta.tag}</span>
              <h2>
                {ev.cta.title} <span>{ev.cta.titleAccent}</span>
              </h2>
              <p>{ev.cta.text}</p>
              <div className="sh-cta-buttons">
                <Link href="/contact" className="sh-cta-primary">
                  Contact us
                </Link>
                <Link href="/china" className="sh-cta-secondary">
                  Expanding from China
                </Link>
              </div>
            </div>
            <ul className="sh-cta-list" aria-label="How we help">
              {ev.cta.points.map((pt) => (
                <li key={pt.title}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle cx="12" cy="12" r="11" fill="rgba(247,147,30,0.15)" />
                    <path d="M7 12.5l3.2 3L17 9" stroke="#F7931E" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <div>
                    <strong>{pt.title}</strong>
                    <span>{pt.text}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
        <section className="section container">
          <MoreEvents currentHref="/resources/events/shanghai-international-business-cooperation-2026" />
        </section>
      </div>
    </>
  )
}
