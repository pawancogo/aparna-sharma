import { baseRouteDefinitions } from '@portfolio/config'
import { PortfolioData, MetaSheet, RouteConfig } from '../types'
import { normalizeSheetName, getRoutePath } from './routingService'
import { getComponentForSheet } from '../utils/componentMapper'
import { getModuleComponent } from '@/src/config/moduleRegistry'

class RouteService {
  generateRoutes(portfolioData: PortfolioData): RouteConfig[] {
    const routeList: RouteConfig[] = [];
    
    // Register static routes defined via base configuration
    const staticRoutes = baseRouteDefinitions
      .map((definition) => {
        const Component = getModuleComponent(definition.moduleId)
        if (!Component) {
          return null
        }
        
        return {
          path: definition.path,
          sheetName: definition.sheetName || definition.path,
          Component,
        }
      })
      .filter(Boolean) as RouteConfig[]
    
    routeList.push(...staticRoutes)
    
    // Generate routes from meta sheet
    if (portfolioData.Meta && portfolioData.Meta.length > 0) {
      const activeSheets = this.getActiveSheets(portfolioData.Meta);
      
      activeSheets.forEach((item: MetaSheet) => {
        const sheetName = item.sheet_name || item['sheet_name'] || item.Sheet_Name || '';
        const normalized = normalizeSheetName(sheetName).toLowerCase();
        const Component = getComponentForSheet(normalized);
        
        if (Component) {
          const routePath = getRoutePath(normalized);
          const relativePath = routePath.startsWith('/') ? routePath.slice(1) : routePath;
          
          routeList.push({
            path: relativePath,
            sheetName: normalized,
            Component: Component,
          });
        }
      });
    } else {
      // Fallback: create routes for all sheets found in portfolioData
      const dataKeys = Object.keys(portfolioData).filter(k => 
        k !== 'Meta' && 
        k !== 'Contacts' && 
        Array.isArray((portfolioData as any)[k])
      );
      
      dataKeys.forEach((sheetName) => {
        const normalized = sheetName.toLowerCase();
        const Component = getComponentForSheet(normalized);
        if (Component) {
          const routePath = getRoutePath(normalized);
          const relativePath = routePath.startsWith('/') ? routePath.slice(1) : routePath;
          
          routeList.push({
            path: relativePath,
            sheetName: normalized,
            Component: Component,
          });
        }
      });
    }
    
    return routeList
  }

  private getActiveSheets(metaData: MetaSheet[]): MetaSheet[] {
    return metaData.filter((item: MetaSheet) => {
      const active = item.active || item.Active || item.ACTIVE || ''
      return active.toString().toUpperCase() === 'TRUE' || active.toString() === '1'
    })
  }
}

export const routeService = new RouteService()
