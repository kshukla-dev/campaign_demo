'use client'
import { Fragment } from 'react'
import { usePathname } from 'next/navigation'

/**
 * Remounts the page area (<main> and the footer) on every pathname change.
 *
 * Why: on a client-side navigation the <main> and <footer> DOM nodes used to
 * persist from the old page to the new one. When a visitor clicked a link
 * while scrolled down (related posts, footer links), those nodes jumped from
 * the bottom of the old page to the top of the new one, and Chrome counted
 * that as a layout shift against the page they started on (Search Console
 * desktop CLS: home group 1.00, blog group 0.65). Freshly inserted nodes are
 * not layout shifts, so keying by pathname removes it. Adds no DOM wrapper.
 */
export default function RouteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  return <Fragment key={pathname}>{children}</Fragment>
}
