/**
 * Service Layer - Biodata Processing Business Logic
 * SOLID: Single Responsibility - Handles biodata-specific data processing
 * Clean Architecture: Service layer
 */

import { fieldFormattingService } from './fieldFormattingService';

export interface BiodataField {
  key: string;
  value: string;
}

export interface BiodataSection {
  name: string;
  fields: BiodataField[];
}

export interface QualificationData {
  level: string;
  details: string;
}

class BiodataService {
  /**
   * Check if data is in Entity/Value format (Section, Field, Value columns)
   */
  isEntityValueFormat(rows: any[]): boolean {
    if (rows.length === 0) return false;
    
    const firstRow = rows[0];
    const keys = Object.keys(firstRow);
    
    const hasSection = keys.some(k => k.toLowerCase() === 'section');
    const hasField = keys.some(k => 
      k.toLowerCase() === 'field' || k.toLowerCase().includes('field')
    );
    const hasValue = keys.some(k => {
      const lower = k.toLowerCase();
      return lower.includes('details') || 
             lower.includes('value') || 
             lower.includes('your');
    });
    
    return hasSection && hasField && hasValue;
  }

  /**
   * Group fields by section
   */
  groupBySection(rows: any[]): Map<string, BiodataField[]> {
    const sections = new Map<string, BiodataField[]>();
    
    if (this.isEntityValueFormat(rows)) {
      this.processEntityValueFormat(rows, sections);
    } else {
      this.processDirectFormat(rows, sections);
    }
    
    return sections;
  }

  /**
   * Process Entity/Value format (Section, Field, Value)
   */
  private processEntityValueFormat(
    rows: any[],
    sections: Map<string, BiodataField[]>
  ): void {
    let currentSection = 'General Information';
    
    rows.forEach((row) => {
      // Get section name
      const sectionKey = Object.keys(row).find(k => k.toLowerCase() === 'section') || '';
      const sectionValue = sectionKey ? row[sectionKey] : '';
      if (sectionValue && fieldFormattingService.shouldDisplay(sectionValue)) {
        currentSection = sectionValue.toString().trim();
      }
      
      // Get field name
      const fieldKey = Object.keys(row).find(k => 
        k.toLowerCase() === 'field' || k.toLowerCase().includes('field')
      ) || '';
      const fieldName = fieldKey ? row[fieldKey] : '';
      
      // Get value
      const valueKey = Object.keys(row).find(k => {
        const lower = k.toLowerCase();
        return lower.includes('details') || 
               lower.includes('value') || 
               lower.includes('your');
      }) || '';
      const value = valueKey ? row[valueKey] : '';
      
      if (fieldName && fieldFormattingService.shouldDisplay(fieldName)) {
        const fieldNameStr = fieldName.toString().trim();
        
        // Skip profile-related fields
        if (fieldFormattingService.shouldExcludeField(fieldNameStr)) {
          return;
        }
        
        const valueStr = value ? value.toString().trim() : '';
        if (fieldFormattingService.shouldAlwaysDisplay(fieldNameStr) || 
            fieldFormattingService.shouldDisplay(value, fieldNameStr)) {
          if (!sections.has(currentSection)) {
            sections.set(currentSection, []);
          }
          sections.get(currentSection)!.push({
            key: fieldNameStr,
            value: valueStr,
          });
        }
      }
    });
  }

  /**
   * Process direct column format (each column is a field)
   */
  private processDirectFormat(
    rows: any[],
    sections: Map<string, BiodataField[]>
  ): void {
    rows.forEach((row) => {
      const sectionKey = Object.keys(row).find(k => k.toLowerCase() === 'section') || '';
      const sectionField = sectionKey ? row[sectionKey] : '';
      const sectionName = sectionField && fieldFormattingService.shouldDisplay(sectionField)
        ? sectionField.toString().trim()
        : 'General Information';
      
      if (!sections.has(sectionName)) {
        sections.set(sectionName, []);
      }
      
      Object.keys(row).forEach(key => {
        const lowerKey = key.toLowerCase();
        if (lowerKey === 'active' || 
            lowerKey === 'section' || 
            lowerKey === 'field' || 
            fieldFormattingService.shouldExcludeField(key)) {
          return;
        }
        
        const value = row[key];
        if (fieldFormattingService.shouldAlwaysDisplay(key) || 
            fieldFormattingService.shouldDisplay(value, key)) {
          sections.get(sectionName)!.push({
            key: key,
            value: value ? value.toString().trim() : '',
          });
        }
      });
    });
  }

  /**
   * Check if a value is a qualification header
   */
  isQualificationHeader(value: string): boolean {
    const lower = value.toLowerCase();
    return lower.includes('institution') && 
           (lower.includes('university') || lower.includes('board')) &&
           (lower.includes('year') || lower.includes('passing')) &&
           (lower.includes('percentage') || lower.includes('grade'));
  }

  /**
   * Parse qualification data from string
   */
  parseQualification(value: string): QualificationData | null {
    const colonIndex = value.indexOf(':');
    if (colonIndex > 0 && colonIndex < value.length - 1) {
      const level = value.substring(0, colonIndex).trim();
      const details = value.substring(colonIndex + 1).trim();
      if (level && details) {
        return { level, details };
      }
    }
    return null;
  }

  /**
   * Format siblings with count
   */
  formatSiblings(value: string): string {
    if (!value) return '';
    const siblings = value.split(',').map(s => s.trim()).filter(s => s);
    if (siblings.length === 0) return '';
    if (siblings.length === 1) return siblings[0];
    return `${siblings.length}: ${siblings.join(', ')}`;
  }

  /**
   * Get section icon based on section name
   */
  getSectionIcon(sectionName: string): string {
    const lower = sectionName.toLowerCase();
    if (lower.includes('personal') || lower.includes('info')) return '👤';
    if (lower.includes('family')) return '👨‍👩‍👧‍👦';
    if (lower.includes('education') || lower.includes('qualification')) return '🎓';
    if (lower.includes('additional') || lower.includes('other')) return 'ℹ️';
    return '📄';
  }
}

export const biodataService = new BiodataService();
