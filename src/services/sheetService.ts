/**
 * Client-side Google Sheets Service
 * Fetches sheets directly from Google Sheets (no API routes)
 */

import { PortfolioData } from '../types'
import { getOptionalEnvVar } from '../utils/envUtils'
import { loadDummyData } from '../data'
import { sheetDataService } from './sheetDataService'
import { csvToJson } from '../utils/csvParser'

type SheetFormat = 'csv' | 'xlsx'

class SheetService {
  private readonly baseUrl = 'https://docs.google.com/spreadsheets/d'
  private readonly workbookCache = new Map<string, Promise<any>>()
  private readonly workbookCacheTimestamps = new Map<string, number>()

  /**
   * Get master sheet ID from environment (server-side only)
   */
  private getMasterSheetId(): string | undefined {
    // Server-side only: use MASTER_SHEET_ID (not exposed to client)
    return getOptionalEnvVar('MASTER_SHEET_ID')
  }

  /**
   * Get preferred sheet format
   */
  private getPreferredSheetFormat(): SheetFormat {
    const format = getOptionalEnvVar('NEXT_PUBLIC_SHEET_FORMAT') || 'xlsx'
    return format.toLowerCase() === 'csv' ? 'csv' : 'xlsx'
  }

  /**
   * Get cache TTL in milliseconds
   * Default: 3600 seconds (1 hour) for optimal performance
   * Set NEXT_PUBLIC_SHEET_CACHE_TTL to override (in seconds)
   */
  private getCacheTTL(): number {
    const ttlSeconds = parseInt(
      getOptionalEnvVar('NEXT_PUBLIC_SHEET_CACHE_TTL') || '3600',
      10
    )
    return ttlSeconds * 1000
  }

  /**
   * Get CSV URL for a specific sheet tab
   */
  private getSheetCsvUrl(sheetId: string, tabName: string): string {
    const googleSheetName = this.mapSheetNameToGoogleSheet(tabName)
    return `${this.baseUrl}/${sheetId}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(googleSheetName)}`
  }

  /**
   * Get XLSX export URL for the entire workbook
   * Adds cache-busting timestamp to ensure fresh data
   */
  private getSheetXlsxUrl(sheetId: string, bypassCache: boolean = false): string {
    const baseUrl = `${this.baseUrl}/${sheetId}/export?format=xlsx`
    // Add cache-busting timestamp if bypassing cache
    if (bypassCache) {
      return `${baseUrl}&t=${Date.now()}`
    }
    return baseUrl
  }

  /**
   * Map normalized sheet names to actual Google Sheets names
   */
  private mapSheetNameToGoogleSheet(sheetName: string): string {
    const normalized = sheetName.toLowerCase().trim()
    
    if (normalized === 'biodata' || normalized === 'bio-data') {
      return 'bio_data'
    }
    
    if (normalized === 'bio_data') {
      return 'bio_data'
    }
    
    return sheetName
  }

  /**
   * Load XLSX workbook with caching (client-side)
   */
  private async loadWorkbook(sheetId: string, bypassCache: boolean = false): Promise<any> {
    const now = Date.now()
    const cacheTTL = this.getCacheTTL()
    const cachedTimestamp = this.workbookCacheTimestamps.get(sheetId) || 0
    const isExpired = now - cachedTimestamp > cacheTTL

    // Skip cache if bypassCache is true or cache is expired
    if (!bypassCache && this.workbookCache.has(sheetId) && !isExpired) {
      return this.workbookCache.get(sheetId)!
    }

    const workbookPromise = (async () => {
      const url = this.getSheetXlsxUrl(sheetId, bypassCache)
      
      try {
        const response = await fetch(url, {
          cache: 'no-store', // Force no cache
        })


        if (!response.ok) {
          if (response.status === 404) {
            throw new Error(`Unable to find the sheet. Please check that your sheet ID is correct.`)
          } else if (response.status === 403) {
            throw new Error(`Unable to access the sheet. Please make sure your Google Sheet is shared publicly.`)
          } else {
            throw new Error(`Unable to load the sheet. Please try again later.`)
          }
        }

        const arrayBuffer = await response.arrayBuffer()
        
        // Check if response is actually an error JSON
        try {
          const text = new TextDecoder().decode(arrayBuffer.slice(0, 200))
          if (text.trim().startsWith('{') && (text.includes('"error"') || text.includes('"ERROR'))) {
            const errorData = JSON.parse(new TextDecoder().decode(arrayBuffer))
            if (errorData.error || errorData.ERROR) {
              throw new Error(`Unable to load the sheet. Please check your sheet configuration.`)
            }
          }
        } catch (jsonError) {
          // Not JSON, continue with XLSX parsing
        }

        const XLSX = await import('xlsx')
        const workbook = XLSX.read(arrayBuffer, { type: 'array' })
        return workbook
      } catch (error: any) {
        console.error('❌ Error loading workbook:', error)
        throw error
      }
    })()

    this.workbookCache.set(sheetId, workbookPromise)
    this.workbookCacheTimestamps.set(sheetId, now)

    return workbookPromise
  }

  /**
   * Fix __EMPTY column names
   */
  private fixEmptyColumns(data: any[]): any[] {
    if (!data || data.length === 0) return data
    
    const firstRow = data[0]
    const firstRowKeys = Object.keys(firstRow)
    const hasEmptyColumns = firstRowKeys.some(key => 
      key.startsWith('__EMPTY') || 
      key.trim().startsWith('Empty') ||
      key.trim() === 'Empty' ||
      key.includes('EMPTY')
    )
    
    if (!hasEmptyColumns) return data
    
    const firstRowValues = Object.values(firstRow).map(v => String(v).toLowerCase().trim())
    const commonHeaders = ['name', 'description', 'technologies', 'link', 'github', 'image', 'icon', 'company', 'date', 'status', 'active']
    const isHeaderRow = firstRowValues.some(val => commonHeaders.some(header => val.includes(header) || header.includes(val)))
    
    if (isHeaderRow) {
      const columnMap: Record<string, string> = {}
      firstRowKeys.forEach((key) => {
        const headerValue = String(firstRow[key]).toLowerCase().trim()
        
        if (headerValue.includes('name') || headerValue === 'name') {
          columnMap[key] = 'Name'
        } else if (headerValue.includes('description') || headerValue.includes('desc')) {
          columnMap[key] = 'Description'
        } else if (headerValue.includes('technolog') || headerValue.includes('tech')) {
          columnMap[key] = 'Technologies'
        } else if (headerValue.includes('link') && !headerValue.includes('github')) {
          columnMap[key] = 'Link'
        } else if (headerValue.includes('github') || headerValue.includes('git')) {
          columnMap[key] = 'GitHub'
        } else if (headerValue.includes('image') || headerValue.includes('picture') || headerValue.includes('photo')) {
          columnMap[key] = 'Image'
        } else if (headerValue.includes('icon') || headerValue.includes('emoji')) {
          columnMap[key] = 'Icon'
        } else if (headerValue.includes('company') || headerValue.includes('org')) {
          columnMap[key] = 'Company'
        } else if (headerValue.includes('date') || headerValue.includes('created') || headerValue.includes('year')) {
          columnMap[key] = 'Date'
        } else if (headerValue.includes('status') || headerValue.includes('state')) {
          columnMap[key] = 'Status'
        } else if (headerValue.includes('active')) {
          columnMap[key] = 'Active'
        } else {
          const headerStr = String(firstRow[key]).trim()
          columnMap[key] = headerStr.charAt(0).toUpperCase() + headerStr.slice(1)
        }
      })
      
      return data.slice(1).map((row: any) => {
        const mappedRow: any = {}
        Object.keys(row).forEach(key => {
          const mappedKey = columnMap[key] || key
          mappedRow[mappedKey] = row[key]
        })
        return mappedRow
      })
    }
    
    return data
  }

  /**
   * Fetch sheet tab using XLSX format
   */
  private async fetchSheetTabXlsx(sheetId: string, sheetName: string): Promise<any[]> {
    const workbook = await this.loadWorkbook(sheetId)
    const normalizedTabName = this.mapSheetNameToGoogleSheet(sheetName).trim()
    const XLSX = await import('xlsx')
    
    const baseName = sheetName.trim()
    const lowerBase = baseName.toLowerCase()
    const isBiodataVariant = lowerBase === 'biodata' || lowerBase === 'bio_data' || lowerBase === 'bio-data'
    
    const sheetNameVariations = [
      normalizedTabName,
      normalizedTabName.trim(),
      sheetName,
      sheetName.trim(),
      baseName,
      baseName.charAt(0).toUpperCase() + baseName.slice(1).toLowerCase(),
      ...(isBiodataVariant 
        ? ['bio_data', 'Bio_Data', 'BIO_DATA', 'Bio_Data', 'Biodata', 'BIODATA', 'biodata', 'bio-data', 'Bio-Data', 'BIO-DATA']
        : []),
    ]
    
    let worksheet = null
    for (const name of sheetNameVariations) {
      worksheet = workbook.Sheets[name]
      if (worksheet) break
    }

    if (!worksheet) {
      throw new Error(`The "${sheetName}" sheet was not found. Please check that the sheet name is correct in your Google Sheets.`)
    }

    const rawData = XLSX.utils.sheet_to_json<Record<string, string>>(worksheet, {
      defval: '',
      raw: false,
    }) as any[]
    
    return this.fixEmptyColumns(rawData)
  }

  /**
   * Fetch sheet tab using CSV format
   */
  private async fetchSheetTabCsv(sheetId: string, sheetName: string): Promise<any[]> {
    const url = this.getSheetCsvUrl(sheetId, sheetName)
    
    try {
      const response = await fetch(url, {
        cache: 'no-cache',
      })
      
      
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error(`The "${sheetName}" sheet was not found. Please check that the sheet name is correct.`)
        } else if (response.status === 403) {
          throw new Error(`Unable to access the "${sheetName}" sheet. Please make sure your Google Sheet is shared publicly.`)
        } else {
          throw new Error(`Unable to load the "${sheetName}" sheet. Please try again later.`)
        }
      }
      
      const text = await response.text()
      
      // Check if response is actually an error JSON
      if (text.trim().startsWith('{') && (text.includes('"error"') || text.includes('"ERROR'))) {
        try {
          const errorData = JSON.parse(text)
          if (errorData.error || errorData.ERROR) {
            throw new Error(`Unable to load the "${sheetName}" sheet. Please check your sheet configuration.`)
          }
        } catch (parseError) {
          // Not valid JSON, continue with CSV parsing
        }
      }
      
      return csvToJson(text)
    } catch (error: any) {
      throw error
    }
  }

  /**
   * Fetch sheet data (tries XLSX first, then CSV)
   */
  async fetchSheetData(sheetId: string, sheetName: string): Promise<any[]> {
    const preferredFormat = this.getPreferredSheetFormat()
    const loaders = preferredFormat === 'xlsx' 
      ? ['xlsx', 'csv'] as const 
      : ['csv', 'xlsx'] as const

    let lastError: unknown = null

    for (const loader of loaders) {
      try {
        const data = loader === 'xlsx'
          ? await this.fetchSheetTabXlsx(sheetId, sheetName)
          : await this.fetchSheetTabCsv(sheetId, sheetName)

        return data
      } catch (error) {
        lastError = error
      }
    }

    if (lastError) {
      throw this.formatFetchError(lastError, sheetName)
    }

    throw new Error(`Unable to load the "${sheetName}" sheet. Please try again later.`)
  }

  /**
   * Format fetch error with user-friendly messages
   */
  private formatFetchError(error: any, sheetName: string): Error {
    const lowerMessage = (error.message || '').toLowerCase()
    
    // Handle timeout errors
    if (error.message?.includes('timeout')) {
      return new Error(`The request took too long. Please check your internet connection and try again.`)
    }
    
    // Handle specific error messages - convert to user-friendly
    if (lowerMessage.includes('not found') || lowerMessage.includes('404')) {
      return new Error(`The "${sheetName}" sheet was not found. Please check that the sheet name is correct.`)
    }
    if (lowerMessage.includes('access denied') || lowerMessage.includes('403') || lowerMessage.includes('not publicly accessible')) {
      return new Error(`Unable to access the "${sheetName}" sheet. Please make sure your Google Sheet is shared publicly.`)
    }
    if (lowerMessage.includes('empty response')) {
      return new Error(`The "${sheetName}" sheet appears to be empty or unavailable. Please check your sheet configuration.`)
    }
    if (lowerMessage.includes('failed to fetch')) {
      return new Error(`Unable to load the "${sheetName}" sheet. Please check your internet connection and try again.`)
    }
    
    // If message is already user-friendly, return as is
    if (error.message && !error.message.includes('Error:') && !error.message.includes('error loading')) {
      return error instanceof Error ? error : new Error(error.message)
    }
    
    return new Error(`Unable to load the "${sheetName}" sheet. Please try again later.`)
  }

  /**
   * Fetch all sheets from workbook
   */
  async fetchAllSheets(sheetId: string, bypassCache: boolean = false): Promise<Record<string, any[]>> {
    const workbook = await this.loadWorkbook(sheetId, bypassCache)
    const XLSX = await import('xlsx')
    const allSheets: Record<string, any[]> = {}
    
    workbook.SheetNames.forEach((sheetName: string) => {
      try {
        const worksheet = workbook.Sheets[sheetName]
        if (!worksheet) {
          const normalizedName = this.normalizeSheetNameForStorage(sheetName)
          if (!allSheets[normalizedName]) {
            allSheets[normalizedName] = []
          }
          return
        }
        
        const rawData = XLSX.utils.sheet_to_json<Record<string, string>>(worksheet, {
          defval: '',
          raw: false,
        }) as any[]
        
        const fixedData = this.fixEmptyColumns(rawData)
        const normalizedName = this.normalizeSheetNameForStorage(sheetName)
        
        if (allSheets[normalizedName] && allSheets[normalizedName].length > 0) {
          if (fixedData.length > allSheets[normalizedName].length) {
            allSheets[normalizedName] = fixedData
          }
        } else {
          allSheets[normalizedName] = fixedData
        }
      } catch (error) {
        const normalizedName = this.normalizeSheetNameForStorage(sheetName)
        if (!allSheets[normalizedName]) {
          allSheets[normalizedName] = []
        }
        console.error(`Error processing sheet "${sheetName}":`, error)
      }
    })
    
    return allSheets
  }

  /**
   * Normalize sheet name for storage
   */
  private normalizeSheetNameForStorage(sheetName: string): string {
    const normalized = sheetName.toLowerCase().trim()
    
    if (normalized === 'bio_data' || normalized === 'bio-data' || normalized === 'biodata') {
      return 'biodata'
    }
    
    return normalized
  }

  /**
   * Get dummy sheet data
   */
  private async getDummySheetData(sheetName: string): Promise<any[]> {
    const normalizedName = sheetName.toLowerCase().trim()
    
    try {
      switch (normalizedName) {
        case 'meta':
          const { meta } = await import('../data/meta')
          return meta
        case 'about':
          const { about } = await import('../data/about')
          return about
        case 'contacts':
          const { contacts } = await import('../data/contacts')
          return contacts
        case 'skills':
          const { skills } = await import('../data/skills')
          return skills
        case 'experience':
          const { experience } = await import('../data/experience')
          return experience
        case 'projects':
          const { projects } = await import('../data/projects')
          return projects
        case 'services':
          const { services } = await import('../data/services')
          return services
        case 'achievements':
          const { achievements } = await import('../data/achievements')
          return achievements
        case 'biodata':
        case 'bio_data':
          const { biodata } = await import('../data/biodata')
          return biodata
        case 'profile':
          const { profile } = await import('../data/profile')
          return profile
        default:
          return []
      }
    } catch (error) {
      console.error(`Error loading dummy data for ${sheetName}:`, error)
      return []
    }
  }

  /**
   * Validate if sheet data is valid (not empty and has meaningful content)
   */
  private isValidSheetData(data: any[]): boolean {
    if (!Array.isArray(data) || data.length === 0) {
      return false
    }
    // Check if data has at least one row with some content
    return data.some(row => {
      if (!row || typeof row !== 'object') return false
      const values = Object.values(row)
      return values.some(val => val && String(val).trim().length > 0)
    })
  }

  /**
   * Validate if portfolio data is valid
   */
  private isValidPortfolioData(data: PortfolioData): boolean {
    // At minimum, we need Meta, About, or Contacts to be valid
    const hasValidMeta = this.isValidSheetData(data.Meta || [])
    const hasValidAbout = this.isValidSheetData(data.About || [])
    const hasValidContacts = this.isValidSheetData(data.Contacts || [])
    
    return hasValidMeta || hasValidAbout || hasValidContacts
  }

  /**
   * Fetch header data only (Meta, About, Contacts) - optimized for navbar
   */
  async fetchHeaderData(): Promise<Partial<PortfolioData>> {
    const sheetId = this.getMasterSheetId()

    if (!sheetId) {
      const dummy = await loadDummyData()
      return {
        Meta: dummy.Meta,
        About: dummy.About,
        Contacts: dummy.Contacts,
      }
    }

    try {
      const [metaData, aboutData, contactsData] = await Promise.all([
        this.fetchSheetSafe(sheetId, 'Meta'),
        this.fetchSheetSafe(sheetId, 'About'),
        this.fetchSheetSafe(sheetId, 'Contacts'),
      ])

      // Validate fetched data - if invalid, use dummy data
      if (!this.isValidSheetData(metaData) && !this.isValidSheetData(aboutData) && !this.isValidSheetData(contactsData)) {
        console.warn('⚠️ Fetched sheet data appears invalid. Falling back to dummy data.')
        const dummy = await loadDummyData()
        return {
          Meta: dummy.Meta,
          About: dummy.About,
          Contacts: dummy.Contacts,
        }
      }

      const transformedAboutData = this.transformAboutData(aboutData)

      return {
        Meta: metaData.length > 0 ? metaData : (await loadDummyData()).Meta,
        About: transformedAboutData.length > 0 ? transformedAboutData : (await loadDummyData()).About,
        Contacts: contactsData.length > 0 ? contactsData : (await loadDummyData()).Contacts,
      }
    } catch (error: any) {
      console.error('❌ Error in fetchHeaderData:', error)
      const dummy = await loadDummyData()
      return {
        Meta: dummy.Meta,
        About: dummy.About,
        Contacts: dummy.Contacts,
      }
    }
  }

  /**
   * Fetch master sheet data (all sheets) - OPTIMIZED: Fetches entire workbook at once
   * This avoids multiple API calls and improves performance
   */
  async fetchMasterData(): Promise<PortfolioData> {
    const sheetId = this.getMasterSheetId()

    if (!sheetId) {
      console.error('❌ No sheet ID configured. Falling back to dummy data.')
      console.error('💡 Make sure MASTER_SHEET_ID is set in your .env file and restart the dev server!')
      return loadDummyData()
    }

    try {
      // Fetch all sheets at once from the workbook (single API call)
      // Use normal cache behavior - cache will be respected based on TTL (60 seconds default)
      // Cache is only bypassed when explicitly cleared via the cache endpoint
      const allSheets = await this.fetchAllSheets(sheetId, false)
      
      // Check if we got empty data (invalid sheet ID or sheet doesn't exist)
      const hasAnyData = Object.values(allSheets).some(sheet => Array.isArray(sheet) && sheet.length > 0)
      if (!hasAnyData) {
        console.warn('⚠️ Sheet appears to be empty or invalid. Falling back to dummy data.')
        return loadDummyData()
      }
      
      // Extract and transform the data
      // fetchAllSheets normalizes all sheet names to lowercase via normalizeSheetNameForStorage
      const metaData = allSheets['meta'] || []
      const aboutData = allSheets['about'] || []
      const contactsData = allSheets['contacts'] || []
      const skillsData = allSheets['skills'] || []
      const experienceData = allSheets['experience'] || []
      const projectsData = allSheets['projects'] || []
      const servicesData = allSheets['services'] || []
      const achievementsData = allSheets['achievements'] || []
      const biodataData = allSheets['biodata'] || allSheets['bio_data'] || []
      
      const transformedAboutData = this.transformAboutData(aboutData)
      
      // Include all other sheets that might exist in the workbook
      const portfolioData: PortfolioData = {
        Meta: metaData,
        About: transformedAboutData,
        Contacts: contactsData,
        Skills: skillsData,
        Experience: experienceData,
        Projects: projectsData,
        Services: servicesData,
        Achievements: achievementsData,
        Biodata: biodataData,
      }
      
      // Add any additional sheets that were fetched but not in the standard list
      Object.keys(allSheets).forEach(sheetKey => {
        const normalizedKey = sheetKey.toLowerCase()
        if (!['meta', 'about', 'contacts', 'skills', 'experience', 'projects', 'services', 'achievements', 'biodata', 'bio_data'].includes(normalizedKey)) {
          // Add as-is to portfolioData
          ;(portfolioData as any)[normalizedKey] = allSheets[sheetKey]
        }
      })
      
      // Validate portfolio data - if invalid, fall back to dummy data
      if (!this.isValidPortfolioData(portfolioData)) {
        console.warn('⚠️ Fetched sheet data appears invalid or empty. Falling back to dummy data.')
        return loadDummyData()
      }
      
      // For individual sheets, if they're empty, use dummy data for those specific sheets
      const dummy = await loadDummyData()
      return {
        Meta: this.isValidSheetData(metaData) ? metaData : dummy.Meta,
        About: this.isValidSheetData(transformedAboutData) ? transformedAboutData : dummy.About,
        Contacts: this.isValidSheetData(contactsData) ? contactsData : dummy.Contacts,
        Skills: this.isValidSheetData(skillsData) ? skillsData : dummy.Skills,
        Experience: this.isValidSheetData(experienceData) ? experienceData : dummy.Experience,
        Projects: this.isValidSheetData(projectsData) ? projectsData : dummy.Projects,
        Services: this.isValidSheetData(servicesData) ? servicesData : dummy.Services,
        Achievements: this.isValidSheetData(achievementsData) ? achievementsData : dummy.Achievements,
        Biodata: this.isValidSheetData(biodataData) ? biodataData : dummy.Biodata,
      }
    } catch (error: any) {
      console.error('❌ Error in fetchMasterData:', error)
      console.error('Error details:', {
        message: error?.message,
        stack: error?.stack
      })
      
      // Check if error indicates invalid sheet ID (404, 403, 400, or network errors)
      const errorMessage = error?.message?.toLowerCase() || ''
      const isInvalidSheetId = 
        errorMessage.includes('not found') ||
        errorMessage.includes('404') ||
        errorMessage.includes('access denied') ||
        errorMessage.includes('403') ||
        errorMessage.includes('bad request') ||
        errorMessage.includes('400') ||
        errorMessage.includes('network error') ||
        error?.response?.status === 404 ||
        error?.response?.status === 403 ||
        error?.response?.status === 400
      
      // If invalid sheet ID, immediately fall back to dummy data
      if (isInvalidSheetId) {
        console.warn('⚠️ Invalid sheet ID or sheet not accessible. Falling back to dummy data.')
        return loadDummyData()
      }
      
      // For other errors, try fallback to essential sheets only
      try {
        const [metaData, aboutData, contactsData] = await Promise.all([
          this.fetchSheetSafe(sheetId, 'Meta'),
          this.fetchSheetSafe(sheetId, 'About'),
          this.fetchSheetSafe(sheetId, 'Contacts'),
        ])
        
        const transformedAboutData = this.transformAboutData(aboutData)
        
        // Validate fallback data
        if (!this.isValidSheetData(metaData) && !this.isValidSheetData(transformedAboutData) && !this.isValidSheetData(contactsData)) {
          console.warn('⚠️ Fallback sheet data also appears invalid. Using dummy data.')
          return loadDummyData()
        }
        
        const dummy = await loadDummyData()
        return {
          Meta: this.isValidSheetData(metaData) ? metaData : dummy.Meta,
          About: this.isValidSheetData(transformedAboutData) ? transformedAboutData : dummy.About,
          Contacts: this.isValidSheetData(contactsData) ? contactsData : dummy.Contacts,
        }
      } catch (fallbackError: any) {
        console.error('❌ Fallback also failed:', fallbackError)
        console.error('💡 Using dummy data as last resort')
        return loadDummyData()
      }
    }
  }

  /**
   * Fetch sheet with error handling
   */
  private async fetchSheetSafe(sheetId: string, sheetName: string): Promise<any[]> {
    try {
      const data = await this.fetchSheetData(sheetId, sheetName)
      return data
    } catch (error: any) {
      console.error(`❌ Error fetching ${sheetName}:`, error)
      console.error(`Error details:`, {
        message: error?.message,
        stack: error?.stack,
        sheetName,
        sheetId: sheetId.substring(0, 15) + '...'
      })
      // Return empty array but log the error clearly
      return []
    }
  }

  /**
   * Transform About data from Entity/value format
   */
  private transformAboutData(aboutData: any[]): any[] {
    return sheetDataService.transformAboutData(aboutData)
  }

  /**
   * Fetch a specific sheet by name
   */
  async fetchSheetByName(sheetName: string): Promise<any[]> {
    const sheetId = this.getMasterSheetId()
    
    if (!sheetId) {
      return this.getDummySheetData(sheetName)
    }
    
    return this.fetchSheetData(sheetId, sheetName)
  }

  /**
   * Fetch all sheets for analysis
   * Uses cached data when available for faster analysis (structure rarely changes)
   */
  async fetchAllSheetsForAnalysis(): Promise<Record<string, any[]>> {
    const sheetId = this.getMasterSheetId()
    
    if (!sheetId) {
      // Return empty object for dummy data case
      return {}
    }
    
    // Use cached data for analysis (faster, structure analysis doesn't need fresh data)
    // Cache TTL is 1 hour, which is fine for structure analysis
    return this.fetchAllSheets(sheetId, false)
  }

  /**
   * Clear cached workbook data so next request fetches fresh sheets
   * Deletes cache entries and sets timestamps to 0 to force immediate expiration
   */
  clearCache(sheetId?: string): void {
    if (sheetId) {
      // Delete cache entry to ensure next fetch bypasses cache
      this.workbookCache.delete(sheetId)
      // Set timestamp to 0 to force immediate expiration (backup safety)
      this.workbookCacheTimestamps.set(sheetId, 0)
      return
    }

    // Clear all caches
    this.workbookCache.clear()
    // Clear all timestamps (they'll be recreated on next fetch)
    this.workbookCacheTimestamps.clear()
  }

  /**
   * Check if dummy data is being used
   */
  async isUsingDummyData(): Promise<boolean> {
    const sheetId = this.getMasterSheetId()
    if (!sheetId) {
      return true
    }
    
    // Check if sheet ID is valid by trying to fetch a small piece of data
    try {
      // Try to fetch just one sheet to validate the sheet ID
      // Use fetchSheetData directly (not fetchSheetSafe) to catch errors
      const metaData = await this.fetchSheetData(sheetId, 'Meta')
      
      // Check if we got valid data (not empty)
      if (Array.isArray(metaData) && metaData.length > 0) {
        return false // Sheet ID is valid and has data
      }
      
      // Empty data means invalid sheet ID
      console.warn('⚠️ Sheet ID exists but returned empty data. Will use dummy data.')
      return true
    } catch (error: any) {
      // Check if error indicates invalid sheet ID
      const errorMessage = error?.message?.toLowerCase() || ''
      const isInvalidSheetId = 
        errorMessage.includes('not found') ||
        errorMessage.includes('404') ||
        errorMessage.includes('access denied') ||
        errorMessage.includes('403') ||
        errorMessage.includes('bad request') ||
        errorMessage.includes('400') ||
        errorMessage.includes('empty response') ||
        errorMessage.includes('failed to fetch') ||
        error?.response?.status === 404 ||
        error?.response?.status === 403 ||
        error?.response?.status === 400
      
      if (isInvalidSheetId) {
        console.warn('⚠️ Invalid sheet ID detected. Will use dummy data.')
        return true // Invalid sheet ID, use dummy data
      }
      
      // For other errors (network, timeout), assume sheet might be valid but temporarily unavailable
      // Don't use dummy data in this case - let the error propagate
      return false
    }
  }
}

export const sheetService = new SheetService()

