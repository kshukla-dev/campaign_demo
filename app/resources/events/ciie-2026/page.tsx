import Image from 'next/image'
import Link from 'next/link'
import MoreEvents from '@/components/sections/MoreEvents'
import type { Metadata } from 'next'
import ev from '@/data/ciie-2026-event.json'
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
  name: `${ev.overview.session.title}: ${ev.overview.session.subtitle}`,
  description: ev.overview.paragraphs[2],
  startDate: ev.metadata.date,
  endDate: ev.metadata.date,
  eventStatus: 'https://schema.org/EventScheduled',
  eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
  image: `${SITE_CONFIG.url}${ev.metadata.image}`,
  url: PAGE_URL,
  location: {
    '@type': 'Place',
    name: 'China International Import Expo (CIIE)',
    address: { '@type': 'PostalAddress', addressLocality: 'Shanghai', addressCountry: 'CN' },
  },
  superEvent: {
    '@type': 'Event',
    name: '9th China International Import Expo (CIIE)',
    startDate: '2026-11-05',
    endDate: '2026-11-10',
    location: { '@type': 'Place', name: 'Shanghai', address: { '@type': 'PostalAddress', addressLocality: 'Shanghai', addressCountry: 'CN' } },
  },
  organizer: { '@id': ORGANIZATION_ID },
  performer: ev.fireside.panel.map((p) => ({ '@type': 'Person', name: p.name, jobTitle: p.role })),
}

type Img = { src: string; alt: string; width: number; height: number }

// Photos are served as-is (full-size, high-quality webp) at their natural
// aspect ratio: no optimiser re-compression and no cropping.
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

export default function Ciie2026Page() {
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
.ci-hero{position:relative;left:50%;right:50%;margin-left:-50vw;margin-right:-50vw;margin-top:-70px;width:100vw;box-sizing:border-box;padding:150px 0 88px;background:#0E0F3B;color:#fff;overflow:hidden}
.ci-hero::before{content:'';position:absolute;inset:0;background:radial-gradient(circle at top right,rgba(9,64,123,0.45),transparent 60%);pointer-events:none}
.ci-hero-inner{position:relative;z-index:1;display:grid;grid-template-columns:1fr 1fr;gap:56px;align-items:center}
.ci-hero-tag{display:inline-block;color:var(--accent-sky,#7FCDEE);background:rgba(127,205,238,0.1);border:1px solid rgba(127,205,238,0.2);padding:6px 16px;border-radius:999px;font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;margin-bottom:24px}
.ci-hero h1{font-family:var(--serif);font-size:clamp(30px,4vw,46px);line-height:1.12;letter-spacing:-0.01em;margin:0 0 20px;color:#fff}
.ci-hero h1 span{display:block;color:var(--accent-warm,#F7931E)}
.ci-hero-intro{font-size:16px;line-height:1.65;color:rgba(255,255,255,0.85);margin:0 0 32px;max-width:560px}
.ci-facts{display:flex;flex-wrap:wrap;gap:12px 32px;margin:0;padding:24px 0 0;border-top:1px solid rgba(255,255,255,0.15)}
.ci-facts dt{font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:rgba(255,255,255,0.6);margin-bottom:4px}
.ci-facts dd{margin:0;font-size:15px;font-weight:600;color:#fff}
.ci-hero-photo{border-radius:var(--radius-lg);overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,0.35)}
.ci-hero-photo img,.ci-photo img{display:block;width:100%;height:auto}

.ci-prose p{font-size:16px;line-height:1.75;color:var(--ink-soft);margin:0 0 18px}
.ci-label{display:inline-block;font-size:12px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:var(--accent-warm);margin-bottom:10px}
.ci-h2{font-family:var(--serif);font-size:clamp(24px,3vw,36px);line-height:1.2;margin:0 0 12px;color:var(--ink)}
.ci-byline{font-size:15px;font-weight:600;color:var(--accent);margin:0 0 20px}

.ci-overview{display:grid;grid-template-columns:1.2fr 0.8fr;gap:56px;align-items:start}
.ci-session{background:#0E0F3B;color:#fff;border-radius:var(--radius-lg);padding:32px;position:relative;overflow:hidden}
.ci-session::before{content:'';position:absolute;inset:0;background:radial-gradient(circle at 100% 0%,rgba(247,147,30,0.2),transparent 50%);pointer-events:none}
.ci-session > *{position:relative}
.ci-session-label{font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:var(--accent-sky,#7FCDEE);margin:0 0 12px}
.ci-session h3{font-family:var(--serif);font-size:21px;line-height:1.3;font-weight:500;margin:0 0 8px;color:#fff}
.ci-session-sub{font-size:14px;color:rgba(255,255,255,0.75);margin:0 0 24px}
.ci-agenda{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px;counter-reset:ag}
.ci-agenda li{counter-increment:ag;display:flex;align-items:center;gap:14px;font-size:15px;font-weight:500;padding:12px 14px;border-radius:12px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1)}
.ci-agenda li::before{content:counter(ag, decimal-leading-zero);font-size:12px;font-weight:700;color:var(--accent-warm)}

.ci-split{display:grid;grid-template-columns:1fr 1fr;gap:56px;align-items:center}
.ci-photo{border-radius:var(--radius-lg);overflow:hidden}
.ci-stages-title{font-family:var(--serif);font-size:clamp(22px,2.6vw,30px);line-height:1.2;color:var(--ink);margin:56px 0 8px}
.ci-stages-intro{font-size:15px;color:var(--ink-muted);margin:0 0 24px}
.ci-stages{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}
.ci-stage{--stage:#09407B;display:flex;flex-direction:column;background:var(--bg-card);border:1px solid var(--border);border-top:6px solid var(--stage);border-radius:var(--radius-lg);padding:26px 24px}
.ci-stage-2{--stage:#0E8F6E}
.ci-stage-3{--stage:#F7931E}
.ci-stage-step{font-size:12px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:var(--stage)}
.ci-stage h4{font-family:var(--serif);font-size:26px;font-weight:500;margin:6px 0 4px;color:var(--ink)}
.ci-stage-sub{font-size:14px;font-weight:600;color:var(--ink-muted);margin:0 0 18px}
.ci-stage ul{list-style:none;margin:0 0 20px;padding:0;display:flex;flex-direction:column;gap:10px;flex:1}
.ci-stage li{position:relative;padding-left:18px;font-size:14px;line-height:1.5;color:var(--ink-soft)}
.ci-stage li::before{content:'';position:absolute;left:0;top:8px;width:7px;height:7px;border-radius:2px;background:var(--stage)}
.ci-stage-need{margin:0;padding:14px 16px;border-radius:12px;background:var(--accent-soft);font-size:14px;line-height:1.5;color:var(--ink)}
.ci-stage-need strong{color:var(--stage)}
.ci-subhead{font-size:13px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:var(--ink-muted);margin:48px 0 16px}
.ci-roles{display:flex;flex-wrap:wrap;gap:10px;list-style:none;margin:0 0 28px;padding:0}
.ci-roles li{padding:10px 16px;border-radius:999px;background:var(--accent-soft);color:var(--ink);font-size:14px;font-weight:500}
.ci-note{font-size:16px;line-height:1.75;color:var(--ink-soft);max-width:860px;margin:0}

.ci-band{background:#f4f6f9;border-radius:28px;padding:56px}
.ci-two{display:grid;grid-template-columns:1fr 1fr;gap:48px}
.ci-services{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:8px}
.ci-service{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 18px;background:#fff;border:1px solid var(--border);border-radius:var(--radius);text-decoration:none;color:var(--ink);font-size:15px;font-weight:600;transition:border-color 0.2s,transform 0.2s}
.ci-service:hover{border-color:var(--accent-warm);transform:translateY(-2px)}
.ci-service small{font-size:12px;font-weight:600;color:var(--accent)}
.ci-services-intro{font-size:15px;line-height:1.6;color:var(--ink);font-weight:500;margin:0 0 12px}

.ci-panel{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin:32px 0}
.ci-person{padding:20px 22px;border:1px solid var(--border);border-top:3px solid var(--accent-warm);border-radius:var(--radius);background:var(--bg-card)}
.ci-person strong{display:block;font-size:17px;color:var(--ink);margin-bottom:4px}
.ci-person span{display:block;font-size:14px;line-height:1.5;color:var(--ink-muted)}
.ci-wide{margin-top:48px}
.ci-pair{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:20px;margin-top:40px}
.ci-client{margin-top:48px;padding-top:40px;border-top:1px solid var(--border);max-width:860px}
.ci-theme{font-family:var(--serif);font-size:20px;font-style:italic;color:var(--accent);margin:0 0 20px}
.ci-quote{margin:32px 0 0;padding:28px 32px;border-left:4px solid var(--accent-warm);background:var(--accent-soft);border-radius:0 var(--radius) var(--radius) 0;font-family:var(--serif);font-size:clamp(18px,2vw,22px);line-height:1.5;color:var(--ink)}

.ci-gallery-head{text-align:center;margin-bottom:32px}
.ci-gallery{display:grid;grid-template-columns:1fr 1.125fr;gap:16px;align-items:start;margin-top:16px}
.ci-gallery-col{display:flex;flex-direction:column;gap:16px}
.ci-gallery-pair{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.ci-gallery-item{border-radius:var(--radius-lg);overflow:hidden}
.ci-founders{display:grid;grid-template-columns:1fr 1fr;gap:24px}
.ci-founder strong{display:block;font-size:19px;color:var(--ink);margin:18px 0 4px}
.ci-founder span{display:block;font-size:14px;line-height:1.5;color:var(--ink-muted)}

.ci-cta{position:relative;overflow:hidden;display:grid;grid-template-columns:1.15fr 0.85fr;gap:56px;align-items:center;background:#0E0F3B;color:#fff;border-radius:28px;padding:64px}
.ci-cta::before{content:'';position:absolute;inset:0;background:radial-gradient(circle at 0% 0%,rgba(9,64,123,0.75),transparent 55%),radial-gradient(circle at 100% 100%,rgba(247,147,30,0.18),transparent 45%);pointer-events:none}
.ci-cta > *{position:relative;z-index:1}
.ci-cta-tag{display:block;font-size:12px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:var(--accent-sky,#7FCDEE);margin-bottom:16px}
.ci-cta h2{font-family:var(--serif);font-size:clamp(30px,4vw,50px);line-height:1.08;letter-spacing:-0.01em;margin:0 0 18px;color:#fff}
.ci-cta h2 span{color:var(--accent-warm,#F7931E);font-style:italic}
.ci-cta-copy p{font-size:16px;line-height:1.7;color:rgba(255,255,255,0.8);margin:0 0 32px;max-width:520px}
.ci-cta-buttons{display:flex;flex-wrap:wrap;gap:12px}
.ci-cta-primary,.ci-cta-secondary{display:inline-flex;align-items:center;padding:14px 26px;border-radius:999px;font-size:15px;font-weight:600;text-decoration:none;transition:all 0.25s}
.ci-cta-primary{background:#F7931E;color:#fff;box-shadow:0 6px 20px rgba(247,147,30,0.35)}
.ci-cta-primary:hover{background:#e07d10;transform:translateY(-2px)}
.ci-cta-secondary{border:1px solid rgba(255,255,255,0.45);color:#fff}
.ci-cta-secondary:hover{background:#fff;color:#0E0F3B;transform:translateY(-2px)}
.ci-cta-list{list-style:none;margin:0;padding:28px;display:flex;flex-direction:column;gap:20px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);border-radius:var(--radius-lg)}
.ci-cta-list li{display:flex;gap:14px;align-items:flex-start}
.ci-cta-list svg{flex-shrink:0;margin-top:1px}
.ci-cta-list strong{display:block;font-size:15px;font-weight:600;color:#fff;margin-bottom:2px}
.ci-cta-list span{display:block;font-size:13px;line-height:1.55;color:rgba(255,255,255,0.7)}

@media(max-width:1000px){
  .ci-panel{grid-template-columns:1fr}
  .ci-stages{grid-template-columns:1fr}
}
@media(max-width:900px){
  .ci-hero{padding:120px 0 64px}
  .ci-hero-inner,.ci-overview,.ci-split,.ci-two,.ci-cta{grid-template-columns:1fr;gap:32px}
  .ci-band{padding:32px 20px;border-radius:22px}
  .ci-services{grid-template-columns:1fr}
  .ci-cta{padding:40px 24px;border-radius:22px}
  /* Phone: light hero instead of a long navy block */
  .ci-hero{background:linear-gradient(180deg,var(--accent-soft) 0%,var(--bg) 100%);color:var(--ink);padding:104px 0 32px}
  .ci-hero::before{background:radial-gradient(circle at 100% 0%,rgba(127,205,238,0.28),transparent 55%)}
  .ci-hero h1{color:var(--ink);font-size:clamp(26px,7vw,34px)}
  .ci-hero h1 span{color:#E07D10}
  .ci-hero-tag{color:var(--accent);background:var(--accent-soft);border-color:rgba(9,64,123,0.15);margin-bottom:16px}
  .ci-hero-intro{color:var(--ink-soft);font-size:15px}
  .ci-facts{border-top-color:var(--border)}
  .ci-facts dt{color:var(--ink-muted)}
  .ci-facts dd{color:var(--ink)}
  .ci-hero-photo{box-shadow:0 12px 30px rgba(14,15,59,0.15)}
  .ci-hero-inner{gap:24px}
  /* Phone: text first, then the photo */
  .ci-split .ci-photo{order:2}
}
@media(max-width:560px){
  .ci-gallery,.ci-founders,.ci-gallery-pair{grid-template-columns:1fr}
  .ci-pair{grid-template-columns:1fr}
}
      `}</style>

      <header className="ci-hero">
        <div className="container ci-hero-inner">
          <div>
            <span className="ci-hero-tag">{ev.hero.tag}</span>
            <h1>
              {ev.hero.titleLead} <span>{ev.hero.titleAccent}</span>
            </h1>
            <p className="ci-hero-intro">{ev.hero.intro}</p>
            <dl className="ci-facts">
              {ev.hero.facts.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="ci-hero-photo">
            <Photo img={ev.hero.image} priority />
          </div>
        </div>
      </header>

      <div className="home-content-scale">
        {/* Overview + session agenda */}
        <section className="section container">
          <div className="ci-overview">
            <div className="ci-prose">
              <span className="tag">{ev.overview.tag}</span>
              <h2 className="section-title">{ev.overview.title}</h2>
              {ev.overview.paragraphs.map((p) => (
                <p key={p.slice(0, 32)}>{p}</p>
              ))}
            </div>
            <aside className="ci-session">
              <p className="ci-session-label">{ev.overview.session.label}</p>
              <h3>{ev.overview.session.title}</h3>
              <p className="ci-session-sub">{ev.overview.session.subtitle}</p>
              <ol className="ci-agenda">
                {ev.overview.session.agenda.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ol>
            </aside>
          </div>
          <div className="ci-photo ci-wide">
            <Photo img={ev.overview.image} />
          </div>
        </section>

        {/* Keynote */}
        <section className="section container">
          <div className="ci-split">
            <div className="ci-prose">
              <span className="ci-label">{ev.keynote.label}</span>
              <h2 className="ci-h2">{ev.keynote.title}</h2>
              <p className="ci-byline">{ev.keynote.speaker}</p>
              {ev.keynote.paragraphs.map((p) => (
                <p key={p.slice(0, 32)}>{p}</p>
              ))}
            </div>
            <div className="ci-photo">
              <Photo img={ev.keynote.image} />
            </div>
          </div>

          <h3 className="ci-stages-title">{ev.keynote.stagesTitle}</h3>
          <p className="ci-stages-intro">{ev.keynote.stagesIntro}</p>
          <div className="ci-stages">
            {ev.keynote.stages.map((s, i) => (
              <div key={s.step} className={`ci-stage ci-stage-${i + 1}`}>
                <span className="ci-stage-step">{s.step}</span>
                <h4>{s.title}</h4>
                <p className="ci-stage-sub">{s.subtitle}</p>
                <ul>
                  {s.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
                <p className="ci-stage-need">
                  <strong>Need:</strong> {s.need}
                </p>
              </div>
            ))}
          </div>

          <h3 className="ci-subhead">{ev.keynote.rolesTitle}</h3>
          <ul className="ci-roles">
            {ev.keynote.roles.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          <p className="ci-note">{ev.keynote.closing}</p>
          <div className="ci-pair">
            {ev.keynote.moreImages.map((img) => (
              <div key={img.src} className="ci-photo">
                <Photo img={img} />
              </div>
            ))}
          </div>
        </section>

        {/* Partnership + client perspective */}
        <section className="section container">
          <div className="ci-band">
            <div className="ci-split">
              <div className="ci-prose">
                <span className="ci-label">{ev.partnership.label}</span>
                <h2 className="ci-h2">{ev.partnership.title}</h2>
                {ev.partnership.paragraphs.map((p) => (
                  <p key={p.slice(0, 32)}>{p}</p>
                ))}
                <p className="ci-services-intro">{ev.partnership.servicesIntro}</p>
                <div className="ci-services">
                  {ev.partnership.services.map((s) => (
                    <Link key={s.title} href={s.href} className="ci-service">
                      {s.title}
                      <small>Learn more</small>
                    </Link>
                  ))}
                </div>
              </div>
              <div className="ci-photo">
                <Photo img={ev.partnership.image} />
              </div>
            </div>
            <div className="ci-client">
              <div className="ci-prose">
                <span className="ci-label">{ev.client.label}</span>
                <h2 className="ci-h2">{ev.client.title}</h2>
                <p className="ci-byline">{ev.client.speaker}</p>
                {ev.client.paragraphs.map((p) => (
                  <p key={p.slice(0, 32)}>{p}</p>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Fireside chat */}
        <section className="section container">
          <div className="ci-split" style={{ alignItems: 'start' }}>
            <div className="ci-photo">
              <Photo img={ev.fireside.image} />
            </div>
            <div className="ci-prose">
              <span className="ci-label">{ev.fireside.label}</span>
              <h2 className="ci-h2">{ev.fireside.title}</h2>
              <p className="ci-theme">&ldquo;{ev.fireside.theme}&rdquo;</p>
              {ev.fireside.paragraphs.map((p) => (
                <p key={p.slice(0, 32)}>{p}</p>
              ))}
            </div>
          </div>
          <div className="ci-panel">
            {ev.fireside.panel.map((p) => (
              <div key={p.name} className="ci-person">
                <strong>{p.name}</strong>
                <span>{p.role}</span>
              </div>
            ))}
          </div>
          <blockquote className="ci-quote">{ev.fireside.conclusion}</blockquote>
        </section>

        {/* Looking ahead */}
        <section className="section container">
          <div className="ci-prose" style={{ maxWidth: 860 }}>
            <span className="ci-label">{ev.connections.label}</span>
            <h2 className="ci-h2">{ev.connections.title}</h2>
            {ev.connections.paragraphs.map((p) => (
              <p key={p.slice(0, 32)}>{p}</p>
            ))}
          </div>
        </section>

        {/* Founders */}
        <section className="section container">
          <div className="ci-gallery-head">
            <span className="tag">{ev.founders.tag}</span>
            <h2 className="section-title">{ev.founders.title}</h2>
          </div>
          <div className="ci-founders">
            {ev.founders.people.map((p) => (
              <div key={p.name} className="ci-founder">
                <div className="ci-photo">
                  <Photo img={p.image} />
                </div>
                <strong>{p.name}</strong>
                <span>{p.role}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Booth gallery */}
        <section className="section container">
          <div className="ci-gallery-head">
            <span className="tag">{ev.gallery.tag}</span>
            <h2 className="section-title">{ev.gallery.title}</h2>
          </div>
          {/* Two booth shots side by side on top; below, the tall portrait beside two
              stacked landscape photos. Column widths are sized so both sides end level. */}
          <div className="ci-gallery-pair">
            {ev.gallery.images.slice(0, 2).map((img) => (
              <div key={img.src} className="ci-gallery-item">
                <Photo img={img} />
              </div>
            ))}
          </div>
          <div className="ci-gallery">
            <div className="ci-gallery-item">
              <Photo img={ev.gallery.images[2]} />
            </div>
            <div className="ci-gallery-col">
              {ev.gallery.images.slice(3).map((img) => (
                <div key={img.src} className="ci-gallery-item">
                  <Photo img={img} />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="section container">
          <div className="ci-cta">
            <div className="ci-cta-copy">
              <span className="ci-cta-tag">{ev.cta.tag}</span>
              <h2>
                {ev.cta.title} <span>{ev.cta.titleAccent}</span>
              </h2>
              <p>{ev.cta.text}</p>
              <div className="ci-cta-buttons">
                <Link href="/contact" className="ci-cta-primary">
                  Contact us
                </Link>
                <Link href="/china" className="ci-cta-secondary">
                  Expanding from China
                </Link>
              </div>
            </div>
            <ul className="ci-cta-list" aria-label="How we help">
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
          <MoreEvents currentHref="/resources/events/ciie-2026" />
        </section>
      </div>
    </>
  )
}
