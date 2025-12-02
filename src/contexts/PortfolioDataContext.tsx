'use client'

/**
 * Portfolio Data Context - Persists portfolio data across route changes
 * Prevents unnecessary API calls when navigating between routes
 */

import { createContext, useContext, useState, useEffect, useCallback, useRef, ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { apiService } from '../services/apiService'
import { PortfolioData, PersonalInfo } from '../types'
import { INITIAL_SHEETS, normalizeSheetNameForStorage } from '../utils/constants'
import { buildThemePreference } from '../utils/themeSelector'

interface PortfolioDataContextType {
  portfolioData: PortfolioData | null
  headerData: Partial<PortfolioData> | null
  loading: boolean
  headerLoading: boolean
  error: string | null
  isUnauthorized: boolean
  loadedSheets: Set<string>
  loadingSheets: Set<string>
  sheetErrors: Map<string, string>
  isDummyData: boolean
  themeSelector: string
  loadSheet: (sheetName: string) => Promise<void>
}

const PortfolioDataContext = createContext<PortfolioDataContextType | undefined>(undefined)

export function PortfolioDataProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const [portfolioData, setPortfolioData] = useState<PortfolioData | null>(null)
  const [headerData, setHeaderData] = useState<Partial<PortfolioData> | null>(null)
  const [loading, setLoading] = useState(false) // Only for full data loading
  const [headerLoading, setHeaderLoading] = useState(true) // For header data loading
  const [error, setError] = useState<string | null>(null)
  const [isUnauthorized, setIsUnauthorized] = useState(false) // Track if error is 401 Unauthorized
  const [loadedSheets, setLoadedSheets] = useState<Set<string>>(new Set(INITIAL_SHEETS))
  const [loadingSheets, setLoadingSheets] = useState<Set<string>>(new Set())
  const [sheetErrors, setSheetErrors] = useState<Map<string, string>>(new Map())
  const [isDummyData, setIsDummyData] = useState(false)
  const [isMounted, setIsMounted] = useState(false)
  const [themeSelector, setThemeSelector] = useState(() => buildThemePreference())
  
  const updateThemeSelector = useCallback((aboutData?: PersonalInfo[] | null) => {
    setThemeSelector(buildThemePreference(aboutData))
  }, [])

  // Use refs to track state synchronously and avoid unnecessary re-renders
  const loadedSheetsRef = useRef<Set<string>>(new Set(INITIAL_SHEETS))
  const loadingSheetsRef = useRef<Set<string>>(new Set())
  const hasLoadedMasterRef = useRef(false)
  const hasLoadedHeaderRef = useRef(false)
  const isFetchingRef = useRef(false) // Prevent double calls
  const isFetchingHeaderRef = useRef(false) // Prevent double header calls
  
  // Set mounted flag on client-side only (prevents hydration mismatch)
  useEffect(() => {
    setIsMounted(true)
  }, [])
  
  // Skip full data fetch on website-inquiry page (only needs header data for navbar)
  // Keep refs in sync with state
  useEffect(() => {
    loadedSheetsRef.current = loadedSheets
  }, [loadedSheets])
  
  useEffect(() => {
    loadingSheetsRef.current = loadingSheets
  }, [loadingSheets])

  // Load a sheet lazily when needed via API
  const loadSheet = useCallback(async (sheetName: string) => {
    if (!portfolioData) {
      return
    }
    
    const normalizedSheetName = sheetName.toLowerCase().trim()
    const storageKey = normalizeSheetNameForStorage(normalizedSheetName)
    
    // CRITICAL: Check synchronously using refs FIRST to prevent duplicate calls
    // Check both normalized name and storage key (for biodata variations)
    if (loadedSheetsRef.current.has(normalizedSheetName) || 
        loadedSheetsRef.current.has(storageKey) ||
        loadingSheetsRef.current.has(normalizedSheetName) || 
        loadingSheetsRef.current.has(storageKey)) {
      return // Already loaded or loading - EXIT IMMEDIATELY
    }
    
    // Check if data already exists in portfolioData (might be loaded but not marked)
    // Check both the normalized name and storage key (for biodata variations)
    const hasData = portfolioData && (
      (portfolioData as any)[normalizedSheetName] !== undefined ||
      (portfolioData as any)[storageKey] !== undefined
    )
    
    if (hasData) {
      // Data exists, mark as loaded if not already marked
      if (!loadedSheetsRef.current.has(normalizedSheetName) && !loadedSheetsRef.current.has(storageKey)) {
        setLoadedSheets(prev => {
          const next = new Set(prev).add(normalizedSheetName).add(storageKey)
          loadedSheetsRef.current = next
          return next
        })
      }
      return // Data already exists
    }
    
    // Load sheet individually (no bulk API calls)
    // Mark as loading IMMEDIATELY (use both normalized name and storage key for consistency)
    // This prevents duplicate calls from other components/effects
    loadingSheetsRef.current = new Set(loadingSheetsRef.current).add(normalizedSheetName).add(storageKey)
    setLoadingSheets(prev => new Set(prev).add(normalizedSheetName).add(storageKey))
    
    // Clear any previous error for this sheet
    setSheetErrors(prev => {
      if (!prev.has(normalizedSheetName) && !prev.has(storageKey)) {
        return prev
      }
      const next = new Map(prev)
      next.delete(normalizedSheetName)
      next.delete(storageKey)
      return next
    })
    
    try {
      // Fetch sheet data via API (server-side fetches sheet, keeps ID secure)
      const sheetData = await apiService.fetchSheet(sheetName)
      
      setPortfolioData(prev => {
        if (!prev) {
          return null
        }
        // Use storage key for consistent storage (handles biodata/bio_data variations)
        // Also store with normalized name for easier lookup
        return {
          ...prev,
          [storageKey]: sheetData,
          [normalizedSheetName]: sheetData, // Store with both keys for compatibility
        }
      })
      setLoadedSheets(prev => {
        const next = new Set(prev).add(normalizedSheetName).add(storageKey)
        loadedSheetsRef.current = next
        return next
      })
      // Clear error on success
      setSheetErrors(prev => {
        if (!prev.has(normalizedSheetName) && !prev.has(storageKey)) {
          return prev
        }
        const next = new Map(prev)
        next.delete(normalizedSheetName)
        next.delete(storageKey)
        return next
      })
    } catch (err: any) {
      const errorMessage = err?.message || `Failed to load sheet "${normalizedSheetName}"`
      // Store error information
      setSheetErrors(prev => {
        const next = new Map(prev)
        next.set(normalizedSheetName, errorMessage)
        next.set(storageKey, errorMessage)
        return next
      })
      // Still set empty array so component can handle the error
      setPortfolioData(prev => {
        if (!prev) return null
        return {
          ...prev,
          [normalizedSheetName]: [],
          [storageKey]: [],
        }
      })
      setLoadedSheets(prev => {
        const next = new Set(prev).add(normalizedSheetName).add(storageKey)
        loadedSheetsRef.current = next
        return next
      })
    } finally {
      setLoadingSheets(prev => {
        const next = new Set(prev)
        next.delete(normalizedSheetName)
        next.delete(storageKey)
        loadingSheetsRef.current = next
        return next
      })
    }
  }, [portfolioData])

  // Use a ref to track if component is mounted (more reliable than closure variable)
  const isMountedRef = useRef(true)
  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
    }
  }, [])

  // Load header data first (Meta, About, Contacts) - needed for navbar on all pages
  useEffect(() => {
    // Skip if already loaded or currently loading
    if (hasLoadedHeaderRef.current || isFetchingHeaderRef.current) {
      // If already loaded but headerLoading is still true, set it to false
      if (hasLoadedHeaderRef.current && headerLoading) {
        setHeaderLoading(false)
      }
      return
    }
    
    isMountedRef.current = true
    
    const loadHeader = async () => {
      // Double-check to prevent race conditions
      if (hasLoadedHeaderRef.current || isFetchingHeaderRef.current) {
        return
      }
      
      isFetchingHeaderRef.current = true
      
      try {
        setHeaderLoading(true)
        setError(null)
        
        const data = await apiService.fetchHeaderData()
        
        if (!data) {
          throw new Error('Received null or undefined header data from API')
        }
        
        if (isMountedRef.current && !hasLoadedHeaderRef.current) {
          // Extract _isDummyData flag if present
          const { _isDummyData, ...cleanData } = data as any
          if (_isDummyData === true) {
            setIsDummyData(true)
          }
          
          setHeaderData(cleanData)
          updateThemeSelector((cleanData as any)?.About as PersonalInfo[] | undefined)
          // Merge header data into portfolioData if it exists
          if (portfolioData) {
            setPortfolioData({ ...portfolioData, ...cleanData })
          }
          setIsUnauthorized(false) // Reset unauthorized flag on successful load
          hasLoadedHeaderRef.current = true
        }
        // Always set loading to false after data is fetched (even if component unmounted)
        setHeaderLoading(false)
      } catch (err: any) {
        if (isMountedRef.current) {
          // Check if error is 401 Unauthorized
          if (err?.status === 401 || err?.message?.includes('Unauthorized')) {
            setIsUnauthorized(true)
            setError('Unauthorized access. Please verify your authentication credentials.')
          } else {
            setIsUnauthorized(false)
            const errorMessage = err?.message || 'Failed to load header data. Please check if MASTER_SHEET_ID is configured correctly.'
            setError(errorMessage)
          }
          hasLoadedHeaderRef.current = false
        }
        // Always set loading to false on error so page can render
        setHeaderLoading(false)
      } finally {
        isFetchingHeaderRef.current = false
      }
    }

    loadHeader()

  }, []) // Only run once on mount

  // Load full master data (ALL SHEETS) upfront - OPTIMIZED: Single API call for entire workbook
  useEffect(() => {
    // Don't re-fetch if already loaded (prevent double calls)
    if (hasLoadedMasterRef.current || portfolioData) {
      return
    }
    
    isMountedRef.current = true
    
    const loadProfileData = async () => {
      // Double-check before making the API call (prevent race conditions and double calls)
      if (hasLoadedMasterRef.current || portfolioData || isFetchingRef.current) {
        return
      }
      
      isFetchingRef.current = true
      
      try {
        setLoading(true)
        setError(null)
        
        // Load ALL sheets at once (entire workbook) - single API call
        // This fetches all sheet data upfront, avoiding per-route API calls
        const data = await apiService.fetchMasterData()
        
        if (!data) {
          throw new Error('Received null or undefined data from API')
        }
        
        // Validate data structure
        if (typeof data !== 'object' || Array.isArray(data)) {
          throw new Error(`Invalid data structure: expected object, got ${Array.isArray(data) ? 'array' : typeof data}`)
        }
        
        // Check if still mounted and not already loaded before updating state
        if (isMountedRef.current && !hasLoadedMasterRef.current) {
          // Extract _isDummyData flag if present
          const { _isDummyData, ...cleanData } = data as any
          setIsDummyData(_isDummyData === true)
          
          // Merge with header data if it exists
          const mergedData = headerData ? { ...headerData, ...cleanData } : cleanData
          setPortfolioData(mergedData as PortfolioData)
          updateThemeSelector((mergedData as any)?.About as PersonalInfo[] | undefined)
          setError(null)
          setIsUnauthorized(false) // Reset unauthorized flag on successful load
          
          // Mark all sheets as loaded since we fetched the entire workbook
          const allSheetNames = new Set<string>(INITIAL_SHEETS)
          // Add all keys from the data as loaded sheets
          Object.keys(mergedData).forEach(key => {
            if (key !== 'Meta' && key !== 'Contacts' && Array.isArray((mergedData as any)[key])) {
              const normalized = key.toLowerCase()
              allSheetNames.add(normalized)
              allSheetNames.add(normalizeSheetNameForStorage(normalized))
            }
          })
          
          setLoadedSheets(allSheetNames)
          loadedSheetsRef.current = allSheetNames
          setLoading(false)
          hasLoadedMasterRef.current = true
        }
      } catch (err: any) {
        if (isMountedRef.current) {
          // Check if error is 401 Unauthorized
          if (err?.status === 401 || err?.message?.includes('Unauthorized')) {
            setIsUnauthorized(true)
            setError('Unauthorized access. Please verify your authentication credentials.')
          } else {
            setIsUnauthorized(false)
            const errorMessage = err?.message || 'Failed to load master sheet data. Please check if MASTER_SHEET_ID is configured correctly.'
            setError(errorMessage)
          }
          hasLoadedMasterRef.current = false
          setLoading(false)
        }
      } finally {
        isFetchingRef.current = false
      }
    }

    loadProfileData()

  }, [headerData]) // Depend on headerData to merge when available

  return (
    <PortfolioDataContext.Provider
      value={{
        portfolioData: portfolioData || (headerData as PortfolioData) || null,
        headerData,
        loading,
        headerLoading,
        error,
        isUnauthorized,
        loadedSheets,
        loadingSheets,
        sheetErrors,
        isDummyData,
        themeSelector,
        loadSheet,
      }}
    >
      {children}
    </PortfolioDataContext.Provider>
  )
}

export function usePortfolioData() {
  const context = useContext(PortfolioDataContext)
  if (context === undefined) {
    throw new Error('usePortfolioData must be used within a PortfolioDataProvider')
  }
  return context
}

