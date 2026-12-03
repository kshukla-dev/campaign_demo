'use client'
import { fillStats } from '@/lib/company-stats'
import './global-country.css'
import React, { useState, useMemo } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Search, MapPin, Building, Clock, ChevronDown, CheckCircle2, Globe2, ShieldCheck } from 'lucide-react'
import dataRaw from '@/data/global-hiring.json'
const data = fillStats(dataRaw)
// Data types based on our updated global-hiring.json schema
type Country = {
  name: string
  status?: string
  address?: string
  href?: string
  region?: string
  flagUrl?: string
  image?: string
  shortAddress?: string
  entityType?: string
  currency?: string
  setupTime?: string
  tagline?: string
}

const countryImages = {
  "The Netherlands": "/countries/eor-netherlands.webp",
  "India": "/countries/eor-india.webp",
  "Poland": "/countries/eor-poland.webp",
  "United Kingdom": "/countries/eor-uk.webp",
  "Germany": "/countries/eor-germany.webp",
  "Italy": "/countries/eor-Italy.webp",
  "Czech Republic": "/countries/eor-czech.webp",
  "France": "/countries/eor-france.webp",
  "Belgium": "/countries/eor-belgium.webp",
  "Spain": "/countries/eor-spain.webp",
  "UAE": "/countries/eor-uae.webp",
  "Hong Kong": "/countries/eor-hong-kong.webp",
  "China": "/countries/eor-china.webp",
  "Portugal": "/countries/portugal.webp",
  "Sweden": "/countries/sweden.webp",
  "Hungary": "/countries/hungary.webp",
  "Romania": "/countries/romania.webp"
}

const flagUrls = {
  "The Netherlands": "/countries/flag/Flag_of_the_Netherlands.svg.webp",
  "India": "/countries/flag/Flag_of_India.svg.webp",
  "Poland": "/countries/flag/Flag_of_Poland.svg.webp",
  "United Kingdom": "/countries/flag/Flag-United-Kingdom.webp",
  "Germany": "/countries/flag/Flag_of_Germany_(3-2).svg.webp",
  "Italy": "/countries/flag/Flag_of_Italy.svg.webp",
  "France": "/countries/flag/Flag_of_France.svg.webp",
  "Belgium": "/countries/flag/Flag_of_Belgium.svg.webp",
  "Spain": "/countries/flag/Flag_of_Spain.svg.webp",
  "Czech Republic": "/countries/flag/Flag_of_the_Czech_Republic.svg.webp",
  "China": "/countries/flag/Flag_of_the_People's_Republic_of_China.svg.webp",
  "Hong Kong": "/countries/flag/Flag_of_Hong_Kong.svg (1).webp",
  "UAE": "/countries/flag/Flag_of_the_United_Arab_Emirates.svg",
  "Portugal": "/countries/flag/Flag_of_Portugal.svg.webp",
  "Sweden": "/countries/flag/Flag_of_Sweden.svg.webp",
  "Hungary": "/countries/flag/Flag_of_Hungary.svg.webp",
  "Romania": "/countries/flag/Flag_of_Romania.svg.webp"
}
export default function GlobalHiringPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [activeRegion, setActiveRegion] = useState('All')

  const countries = data.countries as Country[]
  const totalCountries = countries.length
  const activeCountries = countries.filter(c => c.status !== 'Coming Soon').length

  // Dynamically extract unique regions from the data
  const regions = useMemo(() => {
    const r = new Set(countries.map(c => c.region).filter(Boolean))
    return ['All', ...Array.from(r)] as string[]
  }, [countries])

  // Filter and sort the data
  const filteredAndSortedCountries = useMemo(() => {
    let result = countries

    // Search filter
    if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase()
      result = result.filter(c =>
        c.name.toLowerCase().includes(lowerSearch) ||
        (c.address && c.address.toLowerCase().includes(lowerSearch)) ||
        (c.entityType && c.entityType.toLowerCase().includes(lowerSearch))
      )
    }

    // Region filter
    if (activeRegion !== 'All') {
      result = result.filter(c => c.region === activeRegion)
    }

    // Sort (default A-Z)
    result.sort((a, b) => a.name.localeCompare(b.name))

    return result
  }, [countries, searchTerm, activeRegion])

  return (
    <div className="global-hiring-page">


      {/* Hero Section */}
      <section className="gh-hero">
        <div className="gh-hero-inner">

          <div className="gh-hero-content">
            <span className="gh-hero-eyebrow">Our Global Presence</span>
            <h1 >
              Different Countries<br />
              <em>Stronger Together</em>
            </h1>
            <p className="gh-hero-desc">
              Expand your business borders effortlessly. We handle the complexity of local compliance, payroll, and benefits across {totalCountries}+ countries.
            </p>

          </div>

          <div className="gh-hero-visual">
            <img src="/countries/country.webp" alt="Global map showing entity locations" className="main-illus" />
            <img src="/countries/country.webp" alt="World map background" className="gh-hero-bg-map" aria-hidden="true" />

            {/* Decorative handwritten elements */}
            <div className="gh-handwritten top-left">
              Local presence<br />Global possibilities
              <svg className="gh-handwritten-arrow" viewBox="0 0 50 50" style={{ right: '-35px', top: '10px' }}>
                <path d="M5,5 Q25,20 40,40 M30,40 L40,40 L35,30" />
              </svg>
            </div>

            <div className="gh-handwritten bottom-right">
              Expanding<br />tomorrow together
              <svg className="gh-handwritten-arrow" viewBox="0 0 50 50" style={{ left: '-35px', top: '-10px', transform: 'scaleX(-1) rotate(-45deg)' }}>
                <path d="M5,5 Q25,20 40,40 M30,40 L40,40 L35,30" />
              </svg>
            </div>
          </div>

          <div className="gh-vertical-text">
            People • Business • Opportunities • Without Borders
          </div>

        </div>
      </section>

      {/* Main Content Area */}
      <main className="gh-main">

        {/* Toolbar */}
        <div className="gh-toolbar">
          <div className="gh-search-wrapper">
            <Search />
            <input
              type="text"
              placeholder="Search by country, city, or entity..."
              className="gh-search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* <div className="gh-regions">
            {regions.map(r => ( 
              <button
                key={r}
                className={`gh-region-btn ${activeRegion === r ? 'active' : ''}`}
                onClick={() => setActiveRegion(r)}
              >
                {r}
              </button>
            ))}
          </div> */}
        </div>

        {/* Grid */}
        <div className="gh-grid">
          {filteredAndSortedCountries.length > 0 ? (
            filteredAndSortedCountries.map((country, idx) => (
              <div key={idx} className="gh-card" style={{ position: 'relative' }}>
                <Link href={country.href || '/contact'} style={{ position: 'absolute', inset: 0, zIndex: 1 }} aria-label={`View details for ${country.name}`} />
                <img
                  src={countryImages[country.name as keyof typeof countryImages] || country.image || '/countries/eor-spain.webp'}
                  alt={country.name}
                  className="gh-card-img"
                />
                <div className="gh-card-body">
                  <div className="gh-card-header">
                    <div className="gh-card-title-group">
                      <h3>{country.name}</h3>
                      {/* <span className="gh-card-tagline">{country.tagline || 'Expand your business'}</span> */}
                    </div>
                    {(flagUrls[country.name as keyof typeof flagUrls] || country.flagUrl) && (
                      <img src={flagUrls[country.name as keyof typeof flagUrls] || country.flagUrl} alt={`${country.name} flag`} className="gh-card-flag" />
                    )}
                  </div>

                  <div className="gh-card-meta" style={{ position: 'relative', zIndex: 2 }}>
                    <MapPin size={25} />
                    <span style={{ userSelect: 'text', cursor: 'text' }}>{country.address || country.name}</span>
                  </div>

                  <div style={{ marginBottom: '24px' }}>
                    <span className={`gh-status ${country.status === 'Available' ? 'available' : 'coming-soon'}`}>
                      Learn more
                    </span>
                  </div>

                </div>
              </div>
            ))
          ) : (
            <div className="gh-empty">
              <h3>No countries found</h3>
              <p>Try adjusting your search or region filter.</p>
            </div>
          )}
        </div>

      </main>
    </div>
  )
}
