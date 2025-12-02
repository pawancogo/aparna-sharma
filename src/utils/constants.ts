/**
 * Shared Constants
 */

export const INITIAL_SHEETS: readonly string[] = ['meta', 'about', 'contacts'];

/**
 * Normalize sheet name for storage (handles biodata/bio_data variations)
 */
export function normalizeSheetNameForStorage(sheetName: string): string {
  const normalized = sheetName.toLowerCase().trim();
  // Handle biodata variations - normalize to 'biodata' for consistency
  if (normalized === 'bio_data' || normalized === 'bio-data' || normalized === 'biodata') {
    return 'biodata';
  }
  return normalized;
}

