'use client'

import React from 'react'
import { useBookCall } from './BookCallContext'

interface BookCallButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode
  variant?: 'primary' | 'secondary' | 'link'
}

export default function BookCallButton({ 
  children, 
  variant = 'primary', 
  className = '', 
  style = {},
  ...props 
}: BookCallButtonProps) {
  const { openBookCall } = useBookCall()

  // Base styles depending on variant, but mostly we let the user pass className/style to match their design
  // The user requested: "Do not introduce unnecessary UI changes." so this component should be as unopinionated as possible.
  // It's mostly a convenient wrapper.

  return (
    <button
      {...props}
      onClick={(e) => {
        e.preventDefault()
        if (props.onClick) props.onClick(e)
        openBookCall()
      }}
      className={className}
      style={style}
    >
      {children}
    </button>
  )
}
