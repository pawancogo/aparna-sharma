'use client'

/**
 * Reusable Back to Home Button Component
 * SOLID: Single Responsibility - Only handles navigation button
 * DRY: Reusable across components
 */

import Link from 'next/link'

interface BackToHomeButtonProps {
  to?: string
  className?: string
  show?: boolean
}

export const BackToHomeButton = ({ to = '/', className = '', show = true }: BackToHomeButtonProps) => {
  if (!show) return null

  return (
    <Link
      href={to}
      prefetch={false}
      className={`inline-flex items-center gap-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg hover:scale-105 transition-all duration-300 text-center ${className}`}
    >
      <span>←</span>
      <span>Back to Home</span>
    </Link>
  )
}
