import type { ComponentType } from 'react'
import SheetAnalysis from '@/src/page-components/SheetAnalysis'
import SheetStatus from '@/src/page-components/SheetStatus'
import WebsiteInquiry from '@/src/page-components/WebsiteInquiry'

type ModuleComponentRegistry = Record<string, ComponentType<any>>

const moduleRegistry: ModuleComponentRegistry = {
  analysis: SheetAnalysis,
  sheetAnalysis: SheetAnalysis,
  sheetStatus: SheetStatus,
  websiteInquiry: WebsiteInquiry,
}

export function getModuleComponent(moduleId?: string | null): ComponentType<any> | null {
  if (!moduleId) return null
  return moduleRegistry[moduleId] ?? null
}

export function hasModuleComponent(moduleId?: string | null): boolean {
  return !!getModuleComponent(moduleId)
}

