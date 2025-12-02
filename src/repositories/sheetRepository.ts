import axios from 'axios';
import { csvToJson } from '../utils/csvParser';
import { getOptionalEnvVar } from '../utils/envUtils';

type SheetFormat = 'csv' | 'xlsx';

/**
 * Repository Layer - Data Access
 * SOLID: Single Responsibility - Only handles data fetching
 * Clean Architecture: Data layer - no business logic
 */
class SheetRepository {
  private readonly baseUrl = 'https://docs.google.com/spreadsheets/d';
  private readonly workbookCache = new Map<string, Promise<import('xlsx').WorkBook>>();
  private readonly workbookCacheTimestamps = new Map<string, number>();

  /**
   * Get preferred sheet format from environment variables
   */
  private getPreferredSheetFormat(): SheetFormat {
    const format =
      getOptionalEnvVar('SHEET_FORMAT') ||
      'xlsx'

    return format.toLowerCase() === 'csv' ? 'csv' : 'xlsx'
  }

  /**
   * Get cache TTL in milliseconds
   * Default: 3600 seconds (1 hour) for optimal performance
   * Set SHEET_CACHE_TTL to override (in seconds)
   */
  private getCacheTTL(): number {
    const ttlSeconds = parseInt(
      getOptionalEnvVar('SHEET_CACHE_TTL') ||
      '3600',
      10
    )
    return ttlSeconds * 1000 // Convert to milliseconds
  }

  /**
   * Get CSV URL for a specific sheet tab
   */
  private getSheetCsvUrl(sheetId: string, tabName: string): string {
    const googleSheetName = this.mapSheetNameToGoogleSheet(tabName);
    return `${this.baseUrl}/${sheetId}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(googleSheetName)}`;
  }

  /**
   * Get XLSX export URL for the entire workbook
   */
  private getSheetXlsxUrl(sheetId: string, bypassCache: boolean = false): string {
    const baseUrl = `${this.baseUrl}/${sheetId}/export?format=xlsx`;
    // Add cache-busting timestamp if bypassing cache
    if (bypassCache) {
      return `${baseUrl}&t=${Date.now()}`;
    }
    return baseUrl;
  }

  /**
   * Load XLSX workbook with caching
   */
  private async loadWorkbook(sheetId: string): Promise<import('xlsx').WorkBook> {
    const now = Date.now();
    const cacheTTL = this.getCacheTTL();
    const cachedTimestamp = this.workbookCacheTimestamps.get(sheetId) || 0;
    const isExpired = now - cachedTimestamp > cacheTTL;

    // Check if cache exists and is still valid
    if (this.workbookCache.has(sheetId) && !isExpired) {
      return this.workbookCache.get(sheetId)!;
    }

    // Cache is expired or doesn't exist - fetch fresh data
    const workbookPromise = (async () => {
      const url = this.getSheetXlsxUrl(sheetId);
      
      try {
        const response = await axios.get(url, {
          responseType: 'arraybuffer',
          timeout: 10000,
          validateStatus: (status) => status === 200,
        });

        if (!response.data) {
          throw new Error(`Unable to load the sheet. Please check your sheet configuration.`);
        }

        // Check if response is actually an error JSON (sometimes Google Sheets returns JSON errors with 200 status)
        try {
          const buffer = Buffer.from(response.data);
          const firstBytes = buffer.slice(0, 200).toString('utf8');
          if (firstBytes.trim().startsWith('{') && (firstBytes.includes('"error"') || firstBytes.includes('"ERROR'))) {
            const errorData = JSON.parse(buffer.toString('utf8'));
            if (errorData.error || errorData.ERROR) {
              throw {
                response: {
                  status: 400,
                  data: errorData
                },
                message: errorData.details?.title || errorData.details?.detail || errorData.error || 'Bad Request'
              };
            }
          }
        } catch (jsonError: unknown) {
          // If it's not JSON or parsing fails, it's likely valid XLSX data, continue
          if (jsonError && typeof jsonError === 'object' && 'response' in jsonError) {
            // This was an error response, re-throw it
            throw jsonError
          }
        }

        const XLSX = await import('xlsx');
        return XLSX.read(response.data, { type: 'array' });
      } catch (error: any) {
        // Re-throw with better context for error responses
        if (error.response && error.response.data) {
          const responseData = error.response.data;
          if (typeof responseData === 'object' && (responseData.error || responseData.ERROR)) {
            throw {
              response: {
                status: error.response.status || 400,
                data: responseData
              },
              message: responseData.details?.title || responseData.details?.detail || responseData.error || 'Bad Request'
            };
          }
        }
        throw error;
      }
    })();

    // Update cache with new data and timestamp
    this.workbookCache.set(sheetId, workbookPromise);
    this.workbookCacheTimestamps.set(sheetId, now);

    return workbookPromise;
  }

  /**
   * Clear workbook cache
   * Call this if you need to force refresh data (e.g., after fixing column mapping)
   * Sets timestamp to 0 to ensure cache is considered expired immediately
   */
  clearWorkbookCache(sheetId?: string): void {
    if (sheetId) {
      this.workbookCache.delete(sheetId);
      // Set timestamp to 0 to force immediate expiration on next check
      this.workbookCacheTimestamps.set(sheetId, 0);
    } else {
      this.workbookCache.clear();
      // Set all timestamps to 0 to force immediate expiration
      this.workbookCacheTimestamps.clear();
    }
  }

  /**
   * Map normalized sheet names to actual Google Sheets names
   * This handles cases where the internal name differs from the actual sheet name
   * Handles both directions: biodata -> bio_data and bio_data -> bio_data
   */
  private mapSheetNameToGoogleSheet(sheetName: string): string {
    const normalized = sheetName.toLowerCase().trim();
    
    // Map biodata variations to bio_data (for Google Sheets lookup)
    // This ensures we try bio_data first when looking for biodata
    if (normalized === 'biodata' || normalized === 'bio-data') {
      return 'bio_data';
    }
    
    // If already bio_data, keep it as is
    if (normalized === 'bio_data') {
      return 'bio_data';
    }
    
    // Return original if no mapping needed
    return sheetName;
  }

  /**
   * Fix __EMPTY column names by using first row as headers if it contains header-like values
   */
  private fixEmptyColumns(data: any[]): any[] {
    if (!data || data.length === 0) return data;
    
    const firstRow = data[0];
    const firstRowKeys = Object.keys(firstRow);
    const hasEmptyColumns = firstRowKeys.some(key => 
      key.startsWith('__EMPTY') || 
      key.trim().startsWith('Empty') ||
      key.trim() === 'Empty' ||
      key.includes('EMPTY')
    );
    
    if (!hasEmptyColumns) return data;
    
    // Check if first row contains header-like values
    const firstRowValues = Object.values(firstRow).map(v => String(v).toLowerCase().trim());
    const commonHeaders = ['name', 'description', 'technologies', 'link', 'github', 'image', 'icon', 'company', 'date', 'status', 'active'];
    const isHeaderRow = firstRowValues.some(val => commonHeaders.some(header => val.includes(header) || header.includes(val)));
    
    if (isHeaderRow) {
      // Create column mapping from header row
      const columnMap: Record<string, string> = {};
      firstRowKeys.forEach((key) => {
        const headerValue = String(firstRow[key]).toLowerCase().trim();
        
        // Map common header names
        if (headerValue.includes('name') || headerValue === 'name') {
          columnMap[key] = 'Name';
        } else if (headerValue.includes('description') || headerValue.includes('desc')) {
          columnMap[key] = 'Description';
        } else if (headerValue.includes('technolog') || headerValue.includes('tech')) {
          columnMap[key] = 'Technologies';
        } else if (headerValue.includes('link') && !headerValue.includes('github')) {
          columnMap[key] = 'Link';
        } else if (headerValue.includes('github') || headerValue.includes('git')) {
          columnMap[key] = 'GitHub';
        } else if (headerValue.includes('image') || headerValue.includes('picture') || headerValue.includes('photo')) {
          columnMap[key] = 'Image';
        } else if (headerValue.includes('icon') || headerValue.includes('emoji')) {
          columnMap[key] = 'Icon';
        } else if (headerValue.includes('company') || headerValue.includes('org')) {
          columnMap[key] = 'Company';
        } else if (headerValue.includes('date') || headerValue.includes('created') || headerValue.includes('year')) {
          columnMap[key] = 'Date';
        } else if (headerValue.includes('status') || headerValue.includes('state')) {
          columnMap[key] = 'Status';
        } else if (headerValue.includes('active')) {
          columnMap[key] = 'Active';
        } else {
          // Use the header value as column name (capitalize first letter)
          const headerStr = String(firstRow[key]).trim();
          columnMap[key] = headerStr.charAt(0).toUpperCase() + headerStr.slice(1);
        }
      });
      
      // Skip first row (header) and map remaining rows
      return data.slice(1).map((row: any) => {
        const mappedRow: any = {};
        Object.keys(row).forEach(key => {
          const mappedKey = columnMap[key] || key;
          mappedRow[mappedKey] = row[key];
        });
        return mappedRow;
      });
    }
    
    // If first row is not headers, return data as-is (let component handle it)
    return data;
  }

  /**
   * Fetch sheet tab using XLSX format
   */
  private async fetchSheetTabXlsx(sheetId: string, sheetName: string): Promise<any[]> {
    const workbook = await this.loadWorkbook(sheetId);
    const normalizedTabName = this.mapSheetNameToGoogleSheet(sheetName).trim();
    const XLSX = await import('xlsx');
    
    // Try multiple variations of the sheet name
    // Build all possible variations to try
    const baseName = sheetName.trim();
    const lowerBase = baseName.toLowerCase();
    
    // For biodata/bio_data, we need to try both directions
    // If looking for "biodata", also try "bio_data" and vice versa
    const isBiodataVariant = lowerBase === 'biodata' || lowerBase === 'bio_data' || lowerBase === 'bio-data';
    
    const sheetNameVariations = [
      normalizedTabName,
      normalizedTabName.trim(),
      sheetName,
      sheetName.trim(),
      // Try original case variations
      baseName,
      baseName.charAt(0).toUpperCase() + baseName.slice(1).toLowerCase(),
      // For biodata/bio_data, try all variations in both directions
      ...(isBiodataVariant 
        ? [
            // Try the actual Google Sheets name (bio_data)
            'bio_data', 'Bio_Data', 'BIO_DATA', 'Bio_Data',
            // Try biodata variations
            'Biodata', 'BIODATA', 'biodata',
            // Try bio-data variations
            'bio-data', 'Bio-Data', 'BIO-DATA',
          ]
        : []),
    ];
    
    let worksheet = null;
    for (const name of sheetNameVariations) {
      worksheet = workbook.Sheets[name];
      if (worksheet) break;
    }

    if (!worksheet) {
      throw new Error(`The "${sheetName}" sheet was not found. Please check that the sheet name is correct in your Google Sheets.`);
    }

    const rawData = XLSX.utils.sheet_to_json<Record<string, string>>(worksheet, {
      defval: '',
      raw: false,
    }) as any[];
    
    // Fix __EMPTY column names
    return this.fixEmptyColumns(rawData);
  }

  /**
   * Fetch sheet tab using CSV format
   */
  private async fetchSheetTabCsv(sheetId: string, sheetName: string): Promise<any[]> {
    const url = this.getSheetCsvUrl(sheetId, sheetName);
    
    try {
      const response = await axios.get(url, {
        timeout: 10000,
        validateStatus: (status) => status === 200,
      });
      
      if (!response.data) {
        throw new Error(`The "${sheetName}" sheet appears to be empty or unavailable. Please check your sheet configuration.`);
      }
      
      // Check if response is actually an error JSON response
      const dataStr = typeof response.data === 'string' ? response.data : JSON.stringify(response.data);
      if (dataStr.trim().startsWith('{') && (dataStr.includes('"error"') || dataStr.includes('"ERROR'))) {
        try {
          const errorData = JSON.parse(dataStr);
          if (errorData.error || errorData.ERROR) {
            throw new Error(`Unable to load the "${sheetName}" sheet. Please check your sheet configuration.`);
          }
        } catch (parseError) {
          // If it's not valid JSON, continue with CSV parsing
        }
      }
      
      return csvToJson(response.data);
    } catch (error: any) {
      // Re-throw with better context
      if (error.response && error.response.data) {
        const responseData = error.response.data;
        // Check if it's a JSON error response
        if (typeof responseData === 'object' && (responseData.error || responseData.ERROR)) {
          throw {
            response: {
              status: error.response.status,
              data: responseData
            },
            message: responseData.details?.title || responseData.details?.detail || responseData.error || 'Bad Request'
          };
        }
      }
      throw error;
    }
  }

  /**
   * Fetch all sheets from workbook at once (for analysis)
   * Returns a map of sheet names to their data
   */
  async fetchAllSheets(sheetId: string): Promise<Record<string, any[]>> {
    const workbook = await this.loadWorkbook(sheetId);
    const XLSX = await import('xlsx');
    const allSheets: Record<string, any[]> = {};
    
    // Iterate through all sheet names in the workbook
    workbook.SheetNames.forEach((sheetName: string) => {
      try {
        const worksheet = workbook.Sheets[sheetName];
        if (!worksheet) {
          const normalizedName = this.normalizeSheetNameForStorage(sheetName);
          // Only set if not already set (avoid overwriting)
          if (!allSheets[normalizedName]) {
            allSheets[normalizedName] = [];
          }
          return;
        }
        
        const rawData = XLSX.utils.sheet_to_json<Record<string, string>>(worksheet, {
          defval: '',
          raw: false,
        }) as any[];
        
        // Fix __EMPTY column names
        const fixedData = this.fixEmptyColumns(rawData);
        
        // Normalize sheet name for storage (handles biodata/bio_data variations)
        const normalizedName = this.normalizeSheetNameForStorage(sheetName);
        
        // If we already have data for this normalized name (e.g., both "Biodata" and "bio_data" exist),
        // merge them or use the one with more data
        if (allSheets[normalizedName] && allSheets[normalizedName].length > 0) {
          // If existing data has more rows, keep it; otherwise replace
          if (fixedData.length > allSheets[normalizedName].length) {
            allSheets[normalizedName] = fixedData;
          }
        } else {
          allSheets[normalizedName] = fixedData;
        }
      } catch (error) {
        // If a sheet fails, set empty array only if not already set
        const normalizedName = this.normalizeSheetNameForStorage(sheetName);
        if (!allSheets[normalizedName]) {
          allSheets[normalizedName] = [];
        }
        console.error(`Error processing sheet "${sheetName}":`, error);
      }
    });
    
    return allSheets;
  }

  /**
   * Normalize sheet name for storage (handles variations like biodata/bio_data)
   */
  private normalizeSheetNameForStorage(sheetName: string): string {
    const normalized = sheetName.toLowerCase().trim();
    
    // Handle biodata variations - normalize to 'biodata' for consistency
    // This handles: bio_data, bio-data, Biodata, BIO_DATA, etc.
    if (normalized === 'bio_data' || normalized === 'bio-data' || normalized === 'biodata') {
      return 'biodata';
    }
    
    return normalized;
  }

  /**
   * Fetch and parse sheet data
   * Tries XLSX first (if preferred), then falls back to CSV
   */
  async fetchSheetData(sheetId: string, sheetName: string): Promise<any[]> {
    const preferredFormat = this.getPreferredSheetFormat();
    const loaders = preferredFormat === 'xlsx' 
      ? ['xlsx', 'csv'] as const 
      : ['csv', 'xlsx'] as const;

    let lastError: unknown = null;

    for (const loader of loaders) {
      try {
        const data = loader === 'xlsx'
          ? await this.fetchSheetTabXlsx(sheetId, sheetName)
          : await this.fetchSheetTabCsv(sheetId, sheetName);

        return data
      } catch (error) {
        lastError = error
      }
    }

    // If all loaders failed, throw a formatted error
    if (lastError) {
      throw this.formatFetchError(lastError, sheetName);
    }

    throw new Error(`Unable to load the "${sheetName}" sheet. Please try again later.`);
  }

  private formatFetchError(error: any, sheetName: string): Error {
    // Handle timeout errors
    if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
      return new Error(`The request took too long. Please check your internet connection and try again.`);
    }
    
    // Handle HTTP response errors
    if (error.response) {
      const status = error.response.status;
      
      // Map status codes to user-friendly messages
      if (status === 404) {
        return new Error(`The "${sheetName}" sheet was not found. Please check that the sheet name is correct in your Google Sheets.`);
      } else if (status === 403) {
        return new Error(`Unable to access the "${sheetName}" sheet. Please make sure your Google Sheet is shared publicly with "Anyone with the link can view" permission.`);
      } else if (status === 400) {
        return new Error(`Unable to load the "${sheetName}" sheet. Please verify the sheet name is correct and the sheet exists in your Google Sheets document.`);
      } else if (status === 429) {
        return new Error(`Too many requests. Please wait a moment and try again.`);
      } else if (status >= 500) {
        return new Error(`Google Sheets service is temporarily unavailable. Please try again later.`);
      } else {
        return new Error(`Unable to load the "${sheetName}" sheet. Please try again later.`);
      }
    }
    
    // Handle network errors
    if (error.request) {
      return new Error(`Unable to connect to Google Sheets. Please check your internet connection and try again.`);
    }
    
    // Handle specific error messages
    if (error.message) {
      const lowerMessage = error.message.toLowerCase();
      
      // Convert technical messages to user-friendly ones
      if (lowerMessage.includes('not found') || lowerMessage.includes('404')) {
        return new Error(`The "${sheetName}" sheet was not found. Please check that the sheet name is correct.`);
      }
      if (lowerMessage.includes('access denied') || lowerMessage.includes('403') || lowerMessage.includes('not publicly accessible')) {
        return new Error(`Unable to access the "${sheetName}" sheet. Please make sure your Google Sheet is shared publicly.`);
      }
      if (lowerMessage.includes('empty response')) {
        return new Error(`The "${sheetName}" sheet appears to be empty or unavailable. Please check your sheet configuration.`);
      }
      if (lowerMessage.includes('failed to fetch')) {
        return new Error(`Unable to load the "${sheetName}" sheet. Please check your internet connection and try again.`);
      }
      
      // If it's already a user-friendly message, return as is
      if (error.message.includes(sheetName) && !error.message.includes('Error:') && !error.message.includes('error')) {
        return error instanceof Error ? error : new Error(error.message);
      }
    }
    
    return new Error(`Unable to load the "${sheetName}" sheet. Please try again later.`);
  }
}

export const sheetRepository = new SheetRepository();
