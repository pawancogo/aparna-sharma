/**
 * Service Layer - Home Page Section Building Logic
 * SOLID: Single Responsibility - Handles section building for home page
 * Clean Architecture: Service layer
 */

import { PortfolioData, MetaSheet } from '../types';
import { normalizeSheetName, getRoutePath, getDisplayLabel, buildNavPath } from './routingService';
import { navigationService } from './navigationService';
import { iconService } from './iconService';
import { getFieldValue } from '../utils/dataTransformers';
import { findAboutSheetKey } from '../utils/sheetUtils';

export interface HomeSection {
  path: string;
  title: string;
  description: string;
  icon: string;
  gradient: string;
}

class SectionService {
  /**
   * Build sections for home page from portfolio data
   */
  buildSections(data: PortfolioData): HomeSection[] {
    const sectionsList: HomeSection[] = [];
    const addedPaths = new Set<string>();

    if (data.Meta && data.Meta.length > 0) {
      const activeSheets = navigationService.getActiveSheets(data.Meta);

      activeSheets.forEach((sheet) => {
        const routePath = getRoutePath(sheet.sheetName);
        
        if (!addedPaths.has(routePath)) {
          const metaItem = data.Meta!.find((item: MetaSheet) => {
            const itemSheetName = item.sheet_name || item['sheet_name'] || item.Sheet_Name || '';
            return normalizeSheetName(itemSheetName) === sheet.sheetName;
          });

          const displayName = sheet.displayName || getDisplayLabel(sheet.sheetName);
          const metaIcon = metaItem ? getFieldValue(metaItem, 'icon', '') : '';
          const icon = iconService.getIcon(metaIcon, sheet.sheetName);
          const description = metaItem 
            ? getFieldValue(metaItem, 'description', `${displayName} information`)
            : `${displayName} information`;
          const gradient = metaItem 
            ? getFieldValue(metaItem, 'gradient', 'from-gray-500 to-gray-600')
            : 'from-gray-500 to-gray-600';

          sectionsList.push({
            path: buildNavPath(routePath),
            title: displayName,
            description,
            icon,
            gradient,
          });
          addedPaths.add(routePath);
        }
      });

      // Add About section if not already added
      this.addAboutSectionIfNeeded(data, sectionsList, addedPaths);
    } else {
      // Fallback: create sections from data keys
      this.buildSectionsFromDataKeys(data, sectionsList, addedPaths);
    }

    return sectionsList;
  }

  /**
   * Add About section if not already present
   */
  private addAboutSectionIfNeeded(
    data: PortfolioData,
    sectionsList: HomeSection[],
    addedPaths: Set<string>
  ): void {
    const aboutAlreadyAdded = Array.from(addedPaths).some(path => {
      const pathLower = path.toLowerCase();
      return pathLower.includes('about') || pathLower === '/' || pathLower === '/about';
    });

    if (!aboutAlreadyAdded) {
      const aboutSheetKey = findAboutSheetKey(data);
      
      if (aboutSheetKey && (data as any)[aboutSheetKey] && (data as any)[aboutSheetKey].length > 0) {
        const aboutMetaItem = data.Meta!.find((item: MetaSheet) => {
          const itemSheetName = item.sheet_name || item['sheet_name'] || item.Sheet_Name || '';
          const normalizedItem = normalizeSheetName(itemSheetName);
          const normalizedKey = normalizeSheetName(aboutSheetKey);
          return normalizedItem.toLowerCase() === normalizedKey.toLowerCase();
        });

        const normalized = normalizeSheetName(aboutSheetKey);
        const routePath = getRoutePath(normalized);
        
        if (!addedPaths.has(routePath)) {
          const aboutMetaIcon = aboutMetaItem ? getFieldValue(aboutMetaItem, 'icon', '') : '';
          const icon = iconService.getIcon(aboutMetaIcon, normalized);
          const description = aboutMetaItem 
            ? getFieldValue(aboutMetaItem, 'description', 'Learn more about me')
            : 'Learn more about me';
          const gradient = aboutMetaItem 
            ? getFieldValue(aboutMetaItem, 'gradient', 'from-blue-500 to-cyan-500')
            : 'from-blue-500 to-cyan-500';

          sectionsList.unshift({
            path: buildNavPath(routePath),
            title: getDisplayLabel(normalized),
            description,
            icon,
            gradient,
          });
          addedPaths.add(routePath);
        }
      }
    }
  }

  /**
   * Build sections from data keys (fallback when Meta is not available)
   */
  private buildSectionsFromDataKeys(
    data: PortfolioData,
    sectionsList: HomeSection[],
    addedPaths: Set<string>
  ): void {
    const dataKeys = Object.keys(data).filter(k => 
      k !== 'Meta' && k !== 'Contacts' && Array.isArray((data as any)[k])
    );

    dataKeys.forEach((sheetName) => {
      const normalized = normalizeSheetName(sheetName);
      const routePath = getRoutePath(normalized);
      
      if (!addedPaths.has(routePath)) {
        const lowerKey = normalized.toLowerCase();
        const icon = lowerKey.includes('about') || lowerKey.includes('profile') 
          ? '👤' 
          : lowerKey.includes('contact') 
            ? '📬' 
            : '📋';
        const description = lowerKey.includes('about') || lowerKey.includes('profile')
          ? 'Learn more about me'
          : `${getDisplayLabel(normalized)} information`;

        sectionsList.push({
          path: buildNavPath(routePath),
          title: getDisplayLabel(normalized),
          description,
          icon,
          gradient: 'from-gray-500 to-gray-600',
        });
        addedPaths.add(routePath);
      }
    });
  }
}

export const sectionService = new SectionService();
