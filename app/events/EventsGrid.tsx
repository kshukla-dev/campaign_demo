'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'

export type EventItem = {
  id: string
  title: string
  excerpt: string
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

export default function EventsGrid({ events, categories }: { events: EventItem[]; categories: string[] }) {
  const [active, setActive] = useState('All')
  const filters = ['All', ...categories]
  const shown = active === 'All' ? events : events.filter((e) => e.category === active)

  return (
    <>
      <div className="evh-filters" role="tablist" aria-label="Filter by type">
        {filters.map((f) => {
          const count = f === 'All' ? events.length : events.filter((e) => e.category === f).length
          return (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={active === f}
              className={`evh-filter${active === f ? ' is-active' : ''}`}
              onClick={() => setActive(f)}
            >
              {f === 'All' ? 'All' : `${f}s`}
              <span className="evh-count">{count}</span>
            </button>
          )
        })}
      </div>

      {shown.length === 0 ? (
        <p className="evh-empty">Nothing here yet. Check back soon.</p>
      ) : (
        <div className="evh-grid">
          {shown.map((ev) => (
            <Link key={ev.id} href={ev.detailHref} className="evh-card">
              <div className="evh-media">
                <Image src={ev.image} alt={ev.imageAlt} fill unoptimized />
                <span className="evh-cat">{ev.category}</span>
              </div>
              <div className="evh-body">
                <div className="evh-meta">
                  <time dateTime={ev.startDate}>{fmtDate(ev.startDate)}</time>
                  <span className="evh-sep" aria-hidden="true" />
                  <span>{ev.venue}</span>
                </div>
                <h2>{ev.title}</h2>
                <p>{ev.excerpt}</p>
                <span className="evh-more">Read more</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  )
}
