export interface StaticRouteDefinition {
  /**
   * Stable identifier for the route (used across apps/configs)
   */
  id: string
  /**
   * URL-friendly path segment without leading slash
   */
  path: string
  /**
   * Optional human readable label (navigation, breadcrumbs)
   */
  label?: string
  /**
   * Identifier for the module/component that serves this route
   */
  moduleId: string
  /**
   * Canonical sheet or data slice that powers the route
   */
  sheetName?: string
  /**
   * Whether this route requires portfolio data to be loaded first
   */
  requiresData?: boolean
  /**
   * Additional description or notes for downstream consumers
   */
  description?: string
}

export const baseRouteDefinitions: StaticRouteDefinition[] = [
  {
    id: 'home',
    path: '',
    label: 'Home',
    moduleId: 'home',
    sheetName: 'home',
    requiresData: false,
    description: 'Default landing page for the portfolio experience',
  },
  {
    id: 'analysis',
    path: 'analysis',
    label: 'Analysis',
    moduleId: 'analysis',
    sheetName: 'analysis',
    requiresData: false,
    description: 'Aggregated analytics view for workbook data',
  },
  {
    id: 'sheet-analysis',
    path: 'sheet-analysis',
    label: 'Sheet Analysis',
    moduleId: 'sheetAnalysis',
    sheetName: 'analysis',
    requiresData: false,
    description: 'Legacy alias for sheet analysis tooling',
  },
  {
    id: 'sheet-status',
    path: 'sheet-status',
    label: 'Sheet Status',
    moduleId: 'sheetStatus',
    sheetName: 'sheet-status',
    requiresData: false,
    description: 'Operational health dashboard for sheet ingestion',
  },
  {
    id: 'website-inquiry',
    path: 'website-inquiry',
    label: 'Website Inquiry',
    moduleId: 'websiteInquiry',
    sheetName: 'website-inquiry',
    requiresData: false,
    description: 'Public contact / inquiry form',
  },
]

