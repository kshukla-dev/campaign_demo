'use client'

import React, { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'

/**
 * Popup with the HubSpot Meetings scheduler embedded (same as HubSpot's
 * "Meetings Embed Script": an iframe of the meetings link with ?embed=true).
 * Responsive: a centred box sized to the window on tablet/desktop, full screen
 * on phones. The scheduler scrolls inside its own frame when it is taller.
 */
export default function BookCallModal({ src, onClose }: { src: string; onClose: () => void }) {
  const [loaded, setLoaded] = useState(false)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  return (
    <div className="bcm-overlay" onClick={onClose}>
      <style>{`
        .bcm-overlay{position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(14,15,59,0.6);backdrop-filter:blur(2px)}
        .bcm-box{position:relative;display:flex;flex-direction:column;width:100%;max-width:960px;height:min(760px,calc(100vh - 48px));height:min(760px,calc(100dvh - 48px));padding-top:64px;padding-bottom:28px;background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,0.3)}
        .bcm-close{position:absolute;top:12px;right:12px;z-index:2;display:flex;align-items:center;justify-content:center;width:40px;height:40px;border:none;border-radius:50%;background:#f1f3f7;color:#0E0F3B;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,0.12);transition:background 0.2s}
        .bcm-close:hover{background:#e3e7ef}
        .bcm-frame{display:block;flex:1;width:100%;min-height:0;border:0}
        .bcm-loading{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:15px;color:#6b7280;pointer-events:none}
        @media(max-width:640px){
          .bcm-overlay{padding:0}
          .bcm-box{max-width:none;height:100vh;height:100dvh;padding-top:60px;padding-bottom:20px;border-radius:0}
        }
      `}</style>
      <div
        className="bcm-box"
        role="dialog"
        aria-modal="true"
        aria-label="Book a call with Jackson & Frank"
        onClick={(e) => e.stopPropagation()}
      >
        <button ref={closeRef} type="button" className="bcm-close" onClick={onClose} aria-label="Close">
          <X size={20} />
        </button>
        {!loaded && <div className="bcm-loading">Loading calendar...</div>}
        <iframe
          className="bcm-frame"
          src={src}
          title="Book a call with Jackson & Frank"
          onLoad={() => setLoaded(true)}
        />
      </div>
    </div>
  )
}
