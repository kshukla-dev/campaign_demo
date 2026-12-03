'use client'

import Link, { type LinkProps } from 'next/link'
import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from 'react'
import { parseContactHref, setContactPrefill } from '@/lib/contactPrefill'

type ContactLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps> &
  Omit<LinkProps, 'href'> & {
    href?: string
    reason?: string
    email?: string
    children: ReactNode
  }

/**
 * Next.js Link wrapper for /contact links that keeps the rendered href clean
 * (/contact) while storing any prefill reason/email in sessionStorage on click.
 */
export function ContactLink({
  href = '/contact',
  reason,
  email,
  onClick,
  children,
  ...rest
}: ContactLinkProps) {
  const { cleanHref, prefill } = parseContactHref(href)
  const effectiveReason = reason ?? prefill?.reason
  const effectiveEmail = email ?? prefill?.email

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (effectiveReason || effectiveEmail) {
      setContactPrefill({ reason: effectiveReason, email: effectiveEmail })
    }
    onClick?.(e)
  }

  return (
    <Link href={cleanHref} onClick={handleClick} {...rest}>
      {children}
    </Link>
  )
}
