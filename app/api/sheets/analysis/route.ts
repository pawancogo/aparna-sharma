/**
 * Sheet Analysis API Route
 * Clean Architecture: Controller layer - thin route handler
 * Optimized for performance with cached data support
 */

import { sheetService } from '@/src/services/sheetService'
import { validateApiAuth } from '@/src/utils/apiAuth'
import { successResponse, errorResponse } from '@/src/utils/apiResponse'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
export const revalidate = 0

/**
 * GET /api/sheets/analysis
 * Fetches all sheets for structure analysis
 * Uses cached data when available for faster response
 */
export async function GET() {
  // Check authentication only if not using dummy data
  const authError = await validateApiAuth()
  if (authError) {
    return authError
  }

  try {
    // Fetch all sheets (uses cache if available, TTL: 1 hour)
    // Analysis doesn't need fresh data every time - structure rarely changes
    const data = await sheetService.fetchAllSheetsForAnalysis()
    
    return successResponse(data)
  } catch (error: unknown) {
    const message =
      error instanceof Error
        ? error.message
        : 'Unable to load sheet analysis data. Please try again later.'

    console.error('❌ /api/sheets/analysis error:', error)

    return errorResponse(message, 500)
  }
}


