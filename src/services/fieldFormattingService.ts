/**
 * Service Layer - Field Formatting Business Logic
 * SOLID: Single Responsibility - Handles field name formatting and validation
 * Clean Architecture: Service layer
 */

import { formatFieldName as formatFieldNameUtil, toTitleCase as toTitleCaseUtil } from '../utils/textUtils';

class FieldFormattingService {
  private readonly excludedFields = [
    'profile',
    'sheetlink',
    'sheet_link',
    'sheet link',
    'cookie expiary in days',
    'cookie expiary',
    'cookie',
    'expiary',
    'active',
    'sheet id',
    'sheetid',
  ];

  private readonly alwaysDisplayFields = [
    'height',
    'weight',
  ];

  /**
   * Format field name for display (Title Case)
   */
  formatFieldName(key: string): string {
    return formatFieldNameUtil(key);
  }

  /**
   * Check if a field should be excluded
   */
  shouldExcludeField(key: string): boolean {
    const lowerKey = key.toLowerCase().trim();
    return this.excludedFields.some(field => lowerKey.includes(field));
  }

  /**
   * Check if a field should always be displayed (even if empty)
   */
  shouldAlwaysDisplay(key: string): boolean {
    const lowerKey = key.toLowerCase().trim();
    return this.alwaysDisplayFields.some(field => 
      lowerKey === field || lowerKey.includes(field)
    );
  }

  /**
   * Check if a value should be displayed
   */
  shouldDisplay(value: any, key?: string): boolean {
    // Always show height and weight even if empty
    if (key && this.shouldAlwaysDisplay(key)) {
      return true;
    }
    
    if (!value) return false;
    
    const strValue = value.toString().trim();
    return strValue !== '' && 
           strValue !== '#ERROR!' && 
           strValue.toLowerCase() !== 'active';
  }

  /**
   * Convert text to Title Case
   */
  toTitleCase(text: string): string {
    return toTitleCaseUtil(text);
  }
}

export const fieldFormattingService = new FieldFormattingService();
