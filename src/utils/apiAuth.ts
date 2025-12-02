/**
 * API Authentication Utility
 * DRY: Centralized authentication check for API routes
 * Clean Architecture: Utility layer
 * KISS: Simple wrapper around authentication service
 */

import { authenticationService } from '../services/authenticationService'
import { sheetService } from '../services/sheetService'
import { unauthorizedResponse } from './apiResponse'

/**
 * Validate authentication for API routes
 * Skips authentication if dummy data is being used (no sheet ID or invalid sheet ID)
 * @returns NextResponse with error if unauthorized, or null if authenticated
 */
export async function validateApiAuth() {
  // Check if using dummy data (no sheet ID or invalid sheet ID)
  // This will try to validate the sheet ID first
  const isDummyData = await sheetService.isUsingDummyData()
  if (isDummyData) {
    return null // Allow access when using dummy data (no auth required)
  }

  // Only check authentication when using valid real sheet data
  const authResult = await authenticationService.validateAuthentication()

  if (!authResult.isAuthenticated) {
    return unauthorizedResponse(authResult.reason)
  }

  return null
}

