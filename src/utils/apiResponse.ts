/**
 * API Response Utility
 * DRY: Centralized response formatting
 * Clean Architecture: Utility layer - pure functions
 */

import { NextResponse } from 'next/server'

interface ApiResponseOptions {
  status?: number
  headers?: Record<string, string>
}

const DEFAULT_HEADERS = {
  'Cache-Control': 'no-store, max-age=0',
  'Content-Type': 'application/json',
}

/**
 * Create a successful JSON response
 */
export function successResponse<T>(
  data: T,
  options: ApiResponseOptions = {},
): NextResponse {
  return NextResponse.json(data, {
    status: options.status || 200,
    headers: {
      ...DEFAULT_HEADERS,
      ...options.headers,
    },
  })
}

/**
 * Create an error JSON response
 */
export function errorResponse(
  error: string | Error,
  status: number = 500,
  options: ApiResponseOptions = {},
): NextResponse {
  const message = error instanceof Error ? error.message : error

  return NextResponse.json(
    { error: message },
    {
      status,
      headers: {
        ...DEFAULT_HEADERS,
        ...options.headers,
      },
    },
  )
}

/**
 * Create an unauthorized response
 */
export function unauthorizedResponse(
  reason?: string,
  options: ApiResponseOptions = {},
): NextResponse {
  return NextResponse.json(
    {
      error: 'Unauthorized access',
      reason: reason || 'Authentication failed',
    },
    {
      status: 401,
      headers: {
        ...DEFAULT_HEADERS,
        ...options.headers,
      },
    },
  )
}

/**
 * Create a bad request response
 */
export function badRequestResponse(
  error: string,
  options: ApiResponseOptions = {},
): NextResponse {
  return NextResponse.json(
    { error },
    {
      status: 400,
      headers: {
        ...DEFAULT_HEADERS,
        ...options.headers,
      },
    },
  )
}

