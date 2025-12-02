/**
 * Cache Management API Route
 * Clean Architecture: Controller layer - thin route handler
 * SOLID: Single Responsibility - handles HTTP request/response only
 * KISS: Simple, focused route handler
 * DRY: Uses shared utilities and services
 */

import { cacheService } from '@/src/services/cacheService'
import { parseClearCacheRequest } from '@/src/utils/requestParser'
import { validateApiAuth } from '@/src/utils/apiAuth'
import { successResponse, errorResponse } from '@/src/utils/apiResponse'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
export const revalidate = 0

/**
 * POST /api/sheets/cache
 * Clears sheet cache for a specific sheet or all sheets
 * 
 * Request body (optional):
 * {
 *   "sheetId": "string" // Optional sheet ID to clear specific cache
 * }
 * 
 * Response:
 * {
 *   "success": true,
 *   "message": "Cache cleared for all sheets",
 *   "sheetId": "string" // Optional, only present if specific sheet was cleared
 * }
 */
export async function POST(request: Request) {
  // Allow cache clearing even when unauthorized (useful for troubleshooting)
  // Skip authentication check for cache clearing
  try {
    // Parse request body
    const sheetId = await parseClearCacheRequest(request)

    // Clear cache via service layer
    const result = cacheService.clearCache(sheetId)

    // Log for monitoring
    console.log(`✅ ${result.message}`)

    // Return success response
    return successResponse(result)
  } catch (error: unknown) {
    const message =
      error instanceof Error
        ? error.message
        : 'Unable to clear sheet cache. Please try again later.'

    console.error('❌ /api/sheets/cache error:', error)

    return errorResponse(message, 500)
  }
}


