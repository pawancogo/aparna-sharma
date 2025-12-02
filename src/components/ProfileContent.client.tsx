'use client'

import { useState, useEffect } from 'react'
import { usePortfolioData } from '@/src/contexts/PortfolioDataContext'
import { usePathname } from 'next/navigation'
import { LoadingSpinner, ErrorDisplay } from '@/src/utils/uiHelpers'
import AnimatedBackground from './AnimatedBackground'
import AppRoutes from './AppRoutes.client'
import { selectTheme } from '@/src/data/themeConfig'
import { themeToCssVariables } from '@/src/utils/themeCssVars'

export default function ProfileContent() {
  const pathname = usePathname()
  const [isMounted, setIsMounted] = useState(false)
  const {
    portfolioData,
    headerData,
    headerLoading,
    loading,
    error,
    isUnauthorized,
    loadedSheets,
    loadingSheets,
    sheetErrors,
    loadSheet,
    themeSelector,
  } = usePortfolioData()

  // Set mounted flag on client-side only (prevents hydration mismatch)
  useEffect(() => {
    setIsMounted(true)
  }, [])

  // Check if we're on a page that doesn't need portfolio data (client-side only)
  // During SSR, always assume we need data to prevent hydration mismatch
  const isWebsiteInquiryPage = isMounted && (pathname?.includes('/website-inquiry') || pathname === '/website-inquiry')

  useEffect(() => {
    const root = document.documentElement
    const theme = selectTheme(themeSelector)
    const cssVars = themeToCssVariables(theme)
    Object.entries(cssVars).forEach(([key, value]) => {
      root.style.setProperty(key, value)
    })
  }, [themeSelector])

  // Always render AppRoutes (which includes Navbar) since headerData is available
  // Show loading/error only in the content area below the header
  return (
    <div className="relative min-h-screen">
      <AnimatedBackground />
      <AppRoutes 
        portfolioData={portfolioData} 
        loadSheet={loadSheet} 
        loadedSheets={loadedSheets} 
        loadingSheets={loadingSheets}
        sheetErrors={sheetErrors}
        isLoading={loading && !isWebsiteInquiryPage}
        error={error && !isWebsiteInquiryPage ? error : null}
        isUnauthorized={isUnauthorized && !isWebsiteInquiryPage}
      />
    </div>
  )
}

