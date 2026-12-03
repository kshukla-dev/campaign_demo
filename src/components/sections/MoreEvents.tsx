import Image from 'next/image'
import Link from 'next/link'
import eventsData from '@/data/events.json'

type EventEntry = {
  id: string
  title: string
  startDate: string
  venue: string
  detailHref: string
  category: string
  image: string
  imageAlt: string
}

function fmtDate(iso: string) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })
}

/** Cards for the other events and press releases (newest first), excluding the current page. */
export default function MoreEvents({ currentHref, limit = 3 }: { currentHref: string; limit?: number }) {
  const items = (eventsData.events as EventEntry[])
    .filter((e) => e.detailHref !== currentHref)
    .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())
    .slice(0, limit)
  if (!items.length) return null

  return (
    <div className="mev">
      <style>{`
        .mev-head{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:16px;margin-bottom:28px}
        .mev-head .section-title{margin:0}
        .mev-all{font-size:15px;font-weight:600;color:var(--accent);text-decoration:none}
        .mev-all:hover{text-decoration:underline;text-underline-offset:4px}
        .mev-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px}
        .mev-card{display:flex;flex-direction:column;background:var(--bg-card);border:1px solid var(--border);border-radius:var(--radius-lg);overflow:hidden;text-decoration:none;color:var(--ink);transition:transform 0.25s,box-shadow 0.25s}
        .mev-card:hover{transform:translateY(-4px);box-shadow:0 18px 40px rgba(14,15,59,0.12)}
        .mev-media{position:relative;aspect-ratio:3/2;background:#0E0F3B}
        .mev-media img{object-fit:contain}
        .mev-cat{position:absolute;left:14px;top:14px;padding:5px 11px;border-radius:999px;background:rgba(255,255,255,0.95);color:#0E0F3B;font-size:11px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase}
        .mev-body{display:flex;flex-direction:column;flex:1;padding:20px 22px 22px}
        .mev-meta{font-size:13px;color:var(--ink-muted);margin-bottom:8px}
        .mev-body h3{font-family:var(--serif);font-size:19px;font-weight:500;line-height:1.3;margin:0 0 16px;color:var(--ink);flex:1}
        .mev-more{font-size:14px;font-weight:600;color:var(--accent-warm)}
        @media(max-width:1000px){.mev-grid{grid-template-columns:1fr 1fr}}
        @media(max-width:640px){.mev-grid{grid-template-columns:1fr}}
      `}</style>
      <div className="mev-head">
        <h2 className="section-title">
          More events &amp; <em>press releases</em>
        </h2>
        <Link href="/events" className="mev-all">
          View all
        </Link>
      </div>
      <div className="mev-grid">
        {items.map((ev) => (
          <Link key={ev.id} href={ev.detailHref} className="mev-card">
            <div className="mev-media">
              <Image src={ev.image} alt={ev.imageAlt} fill unoptimized />
              <span className="mev-cat">{ev.category}</span>
            </div>
            <div className="mev-body">
              <div className="mev-meta">
                <time dateTime={ev.startDate}>{fmtDate(ev.startDate)}</time> · {ev.venue}
              </div>
              <h3>{ev.title}</h3>
              <span className="mev-more">Read more</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
