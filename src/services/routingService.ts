import { formatForDisplay as formatTextForDisplay } from '../utils/textUtils';

export function getBasePath(): string {
  return '';
}

export function buildNavPath(routePath: string): string {
  return routePath.startsWith('/') ? routePath : `/${routePath}`;
}

export function normalizeSheetName(sheetName: string): string {
  return sheetName.trim();
}

export function getRoutePath(sheetName: string): string {
  return `/${normalizeSheetName(sheetName).toLowerCase().replace(/_/g, '-')}`;
}

export function formatForDisplay(text: string): string {
  return formatTextForDisplay(text);
}

export function getDisplayLabel(sheetName: string, displayName?: string): string {
  if (displayName?.trim()) {
    return displayName.trim();
  }
  
  const normalized = normalizeSheetName(sheetName).toLowerCase();
  if (normalized.includes('about') || normalized.includes('profile') || normalized.includes('personal')) {
    return 'About';
  }
  
  return formatForDisplay(sheetName);
}
