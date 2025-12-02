import { PortfolioData } from '../types';
import { normalizeSheetName } from '../services/routingService';

/**
 * Find the About sheet key in portfolio data
 * DRY: Centralized logic for finding About sheet
 */
export function findAboutSheetKey(portfolioData: PortfolioData): string {
  const excludedKeys = ['profile', 'meta', 'contacts', 'activeprofile'];
  
  // First pass: exact matches
  const exactMatch = Object.keys(portfolioData).find(k => {
    const keyLower = k.toLowerCase();
    if (excludedKeys.includes(keyLower)) return false;
    return keyLower.includes('about') || keyLower.includes('personal') || keyLower.includes('info');
  });
  
  if (exactMatch) return exactMatch;
  
  // Second pass: partial matches
  const partialMatch = Object.keys(portfolioData).find(k => {
    const keyLower = k.toLowerCase();
    return !excludedKeys.includes(keyLower) &&
           (keyLower.includes('profile') || keyLower.includes('personal') || keyLower.includes('info'));
  });
  
  return partialMatch || 'About';
}

/**
 * Extract personal info from portfolio data
 * DRY: Reusable personal info extraction
 */
export function extractPersonalInfo(portfolioData: PortfolioData): any {
  const aboutSheetKey = findAboutSheetKey(portfolioData);
  const aboutData = (portfolioData as any)[aboutSheetKey] || [];
  return aboutData?.[0] || {};
}

/**
 * Check if a sheet name represents an About/Personal Info sheet
 */
export function isAboutSheet(sheetName: string): boolean {
  const normalized = normalizeSheetName(sheetName).toLowerCase();
  return normalized.includes('about') || 
         normalized.includes('profile') || 
         normalized.includes('personal') ||
         normalized.includes('info');
}
