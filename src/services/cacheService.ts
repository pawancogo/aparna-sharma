/**
 * Cache Service
 * SOLID: Single Responsibility - Handles all cache-related business logic
 * Clean Architecture: Service layer - business logic
 */

import { sheetService } from './sheetService'
import { sheetRepository } from '../repositories'

interface ClearCacheResult {
  success: boolean
  message: string
  sheetId?: string
}

class CacheService {
  /**
   * Clear cache for a specific sheet or all sheets
   * @param sheetId - Optional sheet ID to clear specific cache, undefined clears all
   * @returns Result object with success status and message
   */
  clearCache(sheetId?: string): ClearCacheResult {
    // Clear both caches (sheetService and sheetRepository have separate caches)
    sheetService.clearCache(sheetId)
    sheetRepository.clearWorkbookCache(sheetId)

    const message = sheetId
      ? `Cache cleared for sheet ${sheetId.substring(0, 15)}...`
      : 'Cache cleared for all sheets'

    return {
      success: true,
      message,
      sheetId,
    }
  }
}

export const cacheService = new CacheService()

