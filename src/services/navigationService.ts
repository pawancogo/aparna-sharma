import { MetaSheet } from '../types'
import { normalizeSheetName, getRoutePath, getDisplayLabel, buildNavPath } from './routingService'
import { ActiveSheet, NavItem } from '../domain/models'

class NavigationService {
  getActiveSheets(metaData: MetaSheet[]): ActiveSheet[] {
    return metaData
      .filter((item) => {
        const active = item.active || item.Active || item.ACTIVE || ''
        return active.toString().toUpperCase() === 'TRUE' || active.toString() === '1'
      })
      .map((item) => {
        const sheetName = item.sheet_name || item['sheet_name'] || item.Sheet_Name || ''
        const normalized = normalizeSheetName(sheetName)
        const displayName = item.display_name || 
                           item['display_name'] || 
                           item.Display_Name || 
                           item['Display_Name'] ||
                           item.DisplayName ||
                           item['DisplayName'] || ''
        
        const order = parseInt(item.order || item.Order || item.ORDER || '999') || 999
        
        return {
          sheetName: normalized,
          displayName: displayName.trim(),
          order,
          active: true,
        }
      })
      .sort((a, b) => a.order - b.order)
  }

  buildNavItems(activeSheets: ActiveSheet[], basePath: string): NavItem[] {
    const items: NavItem[] = [{ path: basePath || '/', label: 'Home' }]
    
    activeSheets.forEach((sheet) => {
      const routePath = getRoutePath(sheet.sheetName)
      const fullPath = buildNavPath(routePath)
      const label = sheet.displayName || getDisplayLabel(sheet.sheetName)
      
      items.push({
        path: fullPath,
        label,
        sheetName: sheet.sheetName,
      })
    })
    
    return items
  }

  limitNavItems(items: NavItem[], limit: number = 7): NavItem[] {
    return items.slice(0, limit)
  }
}

export const navigationService = new NavigationService()
