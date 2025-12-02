/**
 * Request Parser Utility
 * DRY: Centralized request body parsing and validation
 * Clean Architecture: Utility layer - pure functions
 * KISS: Simple, focused functions
 */

/**
 * Parse and validate request body
 * @param request - Request object
 * @returns Parsed body or undefined if parsing fails
 */
export async function parseRequestBody<T = unknown>(
  request: Request,
): Promise<T | undefined> {
  try {
    const body = await request.json()
    return body as T
  } catch {
    return undefined
  }
}

/**
 * Extract and validate sheet ID from request body
 * @param body - Request body object
 * @returns Validated sheet ID or undefined
 */
export function extractSheetId(body: unknown): string | undefined {
  if (!body || typeof body !== 'object') {
    return undefined
  }

  const sheetId = (body as { sheetId?: unknown }).sheetId

  if (typeof sheetId === 'string') {
    const trimmed = sheetId.trim()
    return trimmed.length > 0 ? trimmed : undefined
  }

  return undefined
}

/**
 * Parse cache clear request body
 */
export interface ClearCacheRequestBody {
  sheetId?: string
}

export async function parseClearCacheRequest(
  request: Request,
): Promise<string | undefined> {
  const body = await parseRequestBody<ClearCacheRequestBody>(request)
  return extractSheetId(body)
}

