'use client'

import { useEffect } from 'react'
import { ErrorDisplay } from '@/src/utils/uiHelpers'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Application error:', error)
  }, [error])

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="max-w-md w-full mx-auto px-4">
        <ErrorDisplay error={error.message || 'An unexpected error occurred'} />
        <button
          onClick={reset}
          className="mt-4 w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold py-3 px-6 rounded-xl transition-all duration-300 hover:from-purple-600 hover:to-pink-600"
        >
          Try again
        </button>
      </div>
    </div>
  )
}



