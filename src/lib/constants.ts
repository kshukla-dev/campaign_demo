import { COMPANY_STATS } from '@/lib/company-stats'
export const SITE_CONFIG = {
  name: "Jackson & Frank",
  description: `Jackson & Frank provides global HR solutions, Employer of Record (EOR), international payroll, and talent mobility services across ${COMPANY_STATS.ownedMarkets} countries worldwide.`,
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://jacksonandfrank.com",
  // Falls back to the homepage hero background when a page doesn't supply
  // its own `image`. /images/og-image.jpg never existed in public/.
  ogImage: "/home-hero-bg2.webp",
  links: {
    linkedin: "https://www.linkedin.com/company/jacksonandfrank/",
    youtube: "https://www.youtube.com/@JacksonAndFrank",
    wechat: "https://u.wechat.com/EIC3m9H1Odk7U7NAvPHSDjg?s=2",
    trustpilot: "https://www.trustpilot.com/review/jacksonandfrank.com",
  },
} as const

/**
 * Single source of truth for the "Book a call" link used site-wide (HubSpot Meetings).
 * Change it here (or set NEXT_PUBLIC_BOOK_CALL_URL) to update every page at once.
 * The old NEXT_PUBLIC_CALENDLY_URL is ignored on purpose, so a leftover server env
 * value cannot send visitors back to Calendly.
 */
export const BOOK_CALL_URL =
  process.env.NEXT_PUBLIC_BOOK_CALL_URL ||
  "https://meetings-eu1.hubspot.com/anup-ojha/jackson-and-frank"

/** @deprecated Kept so existing imports keep working; points at BOOK_CALL_URL. */
export const CALENDLY_URL = BOOK_CALL_URL

/** True for the booking link (or an old Calendly link), so buttons can open the scheduler. */
export function isBookCallHref(href: string): boolean {
  return href === BOOK_CALL_URL || /calendly\.com|meetings[\w-]*\.hubspot\.com/i.test(href)
}

/** Shown in place of any <img> that fails to load (see the fallback script in app/layout.tsx). */
export const IMAGE_FALLBACK_SRC = "/case-study/smart-mobility-brand-netherlands-workforce-setup.webp"

export const NAVIGATION = {
  main: [
    { name: "Home", href: "/" },
    { name: "Career", href: "https://jobs.jacksonandfrank.com/" },
    { name: "About us", href: "/about-us" },
    { name: "Contact us", href: "/contact" },
  ],
  footer: {
    company: [
      { name: "About us", href: "/about-us" },
      { name: "Services", href: "/employer-of-record" },
      { name: "Career", href: "https://jobs.jacksonandfrank.com/" },
    ],
    legal: [
      { name: "Privacy policy", href: "/privacy-policy" },
      { name: "Sitemap", href: "/sitemaps" },
    ],
    social: [
      { name: "Linkedin", href: "https://www.linkedin.com/company/jacksonandfrank/", kind: "link" },
      { name: "Youtube", href: "https://www.youtube.com/@JacksonAndFrank", kind: "link" },
      { name: "WeChat", href: "https://u.wechat.com/EIC3m9H1Odk7U7NAvPHSDjg?s=2", kind: "modal" },
    ],
  },
} as const

export const CONTACT_INFO = {
  email: "info@jacksonandfrank.com",
  phone: "+31 26 74 40 024",
  address: "Jackson & Frank, Nieuwe Stationsstraat 10, 6811 KS Arnhem, The Netherlands",
  /** Structured address for JSON-LD and forms */
  addressStructured: {
    streetAddress: "Nieuwe Stationsstraat 10",
    addressLocality: "Arnhem",
    postalCode: "6811 KS",
    addressRegion: "Gelderland",
    addressCountry: "NL",
  },
} as const

