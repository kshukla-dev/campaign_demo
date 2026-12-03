'use client'

import React, { createContext, useContext, useCallback, useEffect, useState, ReactNode } from 'react'
import { fireContactConversion } from '@/utils/conversion'
import BookCallModal from './BookCallModal'
import { BOOK_CALL_URL, isBookCallHref } from '@/lib/constants'
import { getAttribution } from '@/lib/attribution'

interface BookCallContextType {
  openBookCall: () => void
}

const BookCallContext = createContext<BookCallContextType | undefined>(undefined)

export function useBookCall() {
  const context = useContext(BookCallContext)
  if (!context) {
    throw new Error('useBookCall must be used within a BookCallProvider')
  }
  return context
}

/** Phone widths: "Book a call" opens the booking page directly rather than the popup. */
const MOBILE_QUERY = '(max-width: 640px)'

const UTM_KEYS =['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid'] as const

/** The HubSpot Meetings link, carrying the visit's UTMs/gclid (from the URL, else the saved attribution). */
export function getBookCallUrl(): string {
  const url = new URL(BOOK_CALL_URL)
  if (typeof window === 'undefined') return url.toString()
  const params = new URLSearchParams(window.location.search)
  const saved = (getAttribution().last ?? {}) as Partial<Record<(typeof UTM_KEYS)[number], string>>
  for (const key of UTM_KEYS) {
    const value = params.get(key) || saved[key]
    if (value) url.searchParams.set(key, value)
  }
  return url.toString()
}

/** The same link with ?embed=true, for the in-page popup. */
export function getBookCallEmbedUrl(): string {
  const url = new URL(getBookCallUrl())
  url.searchParams.set('embed', 'true')
  return url.toString()
}

export function BookCallProvider({ children }: { children: ReactNode }) {
  // "Book a call" opens a popup with the HubSpot meeting scheduler embedded (no pre-form).
  // On phones it opens the HubSpot booking page directly instead of the popup.
  const [embedSrc, setEmbedSrc] = useState<string | null>(null)

  const openBookCall = useCallback(() => {
    fireContactConversion()
    if (window.matchMedia(MOBILE_QUERY).matches) {
      const url = getBookCallUrl()
      // New tab keeps the site open; fall back to this tab if pop-ups are blocked.
      // ('noopener' would make window.open always return null, so detach the opener by hand.)
      const win = window.open(url, '_blank')
      if (win) win.opener = null
      else window.location.href = url
      return
    }
    setEmbedSrc(getBookCallEmbedUrl())
  }, [])

  const closeBookCall = useCallback(() => setEmbedSrc(null), [])

  // Any plain link to the booking page (or an old Calendly link, e.g. inside CMS
  // blog content), or any link marked data-book-call, opens the popup instead of
  // a new tab. Modified clicks (new tab / window) are left alone.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest?.('a')
      if (!a) return
      const href = a.getAttribute('href') || ''
      if (!a.hasAttribute('data-book-call') && !isBookCallHref(href)) return
      e.preventDefault()
      openBookCall()
    }
    // Bubble phase: links whose own handler already opened the popup have
    // called preventDefault by now and are skipped (no double conversion).
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [openBookCall])

  return (
    <BookCallContext.Provider value={{ openBookCall }}>
      {children}
      {embedSrc && <BookCallModal src={embedSrc} onClose={closeBookCall} />}
    </BookCallContext.Provider>
  )
}
