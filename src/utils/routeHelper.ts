/**
 * Route Helper - Common utility for route validation and management
 * This ensures all routes are explicitly validated and prevents catch-all route issues
 */

import { baseRouteDefinitions } from '@portfolio/config'
import { PortfolioData } from '../types'
import { routeService } from '../services/routeService'

export interface ValidRoute {
  path: string
  sheetName: string
  isValid: boolean
}

/**
 * Get all valid routes from portfolio data
 * This is the single source of truth for valid routes
 */
const staticRouteIndex = baseRouteDefinitions.map((definition) => ({
  path: normalizeRoutePath(definition.path),
  requiresData: definition.requiresData !== false,
  sheetName: definition.sheetName || definition.path || '',
}))

function normalizeRoutePath(path: string): string {
  return path.replace(/^\//, '').toLowerCase()
}

export function getValidRoutes(portfolioData: PortfolioData | null): ValidRoute[] {
  if (!portfolioData) {
    // Return static routes that are marked as data-independent
    return staticRouteIndex
      .filter((route) => !route.requiresData)
      .map((route) => ({
        path: route.path,
        sheetName: route.sheetName,
        isValid: true,
      }))
  }

  const routes = routeService.generateRoutes(portfolioData)
  return routes.map(route => ({
    path: route.path,
    sheetName: route.sheetName,
    isValid: true,
  }))
}

/**
 * Check if a route path is valid
 */
export function isValidRoute(
  path: string,
  portfolioData: PortfolioData | null
): boolean {
  if (!path) return false
  
  const normalizedPath = path.toLowerCase().trim()
  
  // Always valid routes (don't need portfolio data)
  const alwaysValidRoutes = staticRouteIndex
    .filter((route) => !route.requiresData)
    .map((route) => route.path)
  
  if (alwaysValidRoutes.includes(normalizedPath)) {
    return true
  }
  
  // Check against generated routes
  const validRoutes = getValidRoutes(portfolioData)
  return validRoutes.some(
    route => route.path.toLowerCase() === normalizedPath
  )
}

/**
 * Get the normalized route path from a URL pathname
 */
export function getRouteFromPathname(pathname: string | null): string {
  if (!pathname) return ''
  
  // Remove leading slash and get the last segment
  const segments = pathname.split('/').filter(Boolean)
  return segments.length > 0 ? segments[segments.length - 1].toLowerCase() : ''
}

/**
 * Check if a pathname matches a valid route
 */
export function isPathnameValid(
  pathname: string | null,
  portfolioData: PortfolioData | null
): boolean {
  const route = getRouteFromPathname(pathname)
  return isValidRoute(route, portfolioData)
}

