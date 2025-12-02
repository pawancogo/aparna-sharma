/**
 * Authentication Hook
 * Checks authentication status and redirects/shows unauthorized if needed
 */

import { useEffect, useState } from 'react'

interface AuthStatus {
  isAuthenticated: boolean | null // null = checking, true = authenticated, false = not authenticated
  isLoading: boolean
  error: string | null
}

export function useAuthentication() {
  const [authStatus, setAuthStatus] = useState<AuthStatus>({
    isAuthenticated: null,
    isLoading: true,
    error: null,
  })

  useEffect(() => {
    // Only check on client side
    if (typeof window === 'undefined') {
      return
    }

    const checkAuthentication = async () => {
      try {
        // Check if authentication is required by calling a lightweight API endpoint
        // We'll use the header endpoint as it's lightweight
        const response = await fetch('/api/sheets/header', {
          method: 'GET',
          cache: 'no-store',
        })

        if (response.status === 401) {
          setAuthStatus({
            isAuthenticated: false,
            isLoading: false,
            error: 'Unauthorized access',
          })
        } else if (response.ok) {
          setAuthStatus({
            isAuthenticated: true,
            isLoading: false,
            error: null,
          })
        } else {
          // For other errors, allow access (might be a temporary issue)
          setAuthStatus({
            isAuthenticated: true,
            isLoading: false,
            error: null,
          })
        }
      } catch (error) {
        // On error, deny access for security
        console.error('Authentication check failed:', error)
        setAuthStatus({
          isAuthenticated: false,
          isLoading: false,
          error: 'Failed to verify authentication',
        })
      }
    }

    // Run authentication check only once on mount
    // Authentication status doesn't change based on route, so no need to re-check on pathname changes
    checkAuthentication()
  }, [])

  return authStatus
}

