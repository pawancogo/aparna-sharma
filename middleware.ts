import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname
  
  // CRITICAL: API routes must be handled by API route handlers, not catch-all pages
  // Add pathname to headers so catch-all route can check it
  const response = NextResponse.next()
  response.headers.set('x-pathname', pathname)
  
  // CRITICAL: API routes must go directly to their route handlers
  // This middleware should not even run for API routes due to matcher config
  // But as a safety check, ensure they pass through
  if (pathname.startsWith('/api/')) {
    return response
  }
  
  // For all other routes, continue normally with pathname header
  return response
}

// CRITICAL: Exclude API routes completely from middleware
// This ensures API routes are handled ONLY by Next.js API route handlers
// and never reach the catch-all page route
export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)).*)',
  ],
}


