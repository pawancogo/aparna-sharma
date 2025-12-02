import { PortfolioData } from '../types';
import { isAboutSheet } from '../utils/sheetUtils';

/**
 * Service Layer - Sheet Data Transformation
 * SOLID: Single Responsibility - Handles sheet data transformations
 * Clean Architecture: Service layer - business logic
 */
class SheetDataService {
  /**
   * Transform About sheet data from Entity/value format to object format
   * About sheet MUST use Entity/Value format only
   */
  transformAboutData(aboutData: any[]): any[] {
    if (!aboutData || aboutData.length === 0) return [];
    
    const firstRow = aboutData[0];
    const firstRowKeys = Object.keys(firstRow);
    const hasEntityColumn = 'Entity' in firstRow || 'entity' in firstRow || 
                           firstRowKeys.some(k => k.toLowerCase().trim() === 'entity');
    const hasValueColumn = 'value' in firstRow || 'Value' in firstRow || 
                          firstRowKeys.some(k => k.toLowerCase().trim() === 'value');
    
    // About sheet MUST be in Entity/Value format
    if (!hasEntityColumn || !hasValueColumn) {
      // If not Entity/Value format, try to convert column-based to Entity/Value
      return this.convertColumnBasedToEntityValue(aboutData);
    }
    
    // Handle completely malformed CSV case
    const firstKey = firstRowKeys[0] || '';
    const firstValue = firstRow[firstKey] || '';
    const isCompletelyMalformed = firstKey.includes('entity') && firstKey.includes('Name') &&
                                   firstKey.includes('Title') &&
                                   firstRowKeys.length >= 2 &&
                                   firstValue.includes('value') &&
                                   (firstValue.match(/[A-Z][a-z]+\s+[A-Z][a-z]+/) || firstValue.length > 50);
    
    if (isCompletelyMalformed) {
      return this.transformMalformedAboutData(aboutData);
    }
    
    // Normal Entity/value format
    return this.transformEntityValueAboutData(aboutData);
  }

  /**
   * Convert column-based format to Entity/Value format
   * This allows backward compatibility while enforcing Entity/Value structure
   */
  private convertColumnBasedToEntityValue(aboutData: any[]): any[] {
    if (!aboutData || aboutData.length === 0) return [];
    
    // Take first row as the data row
    const dataRow = aboutData[0];
    const entityValueRows: any[] = [];
    
    // Convert each column to Entity/Value pair
    Object.keys(dataRow).forEach(key => {
      const value = dataRow[key];
      // Skip empty values
      if (value && value.toString().trim()) {
        entityValueRows.push({
          Entity: key,
          value: value.toString().trim()
        });
      }
    });
    
    // Now transform using Entity/Value transformer
    return this.transformEntityValueAboutData(entityValueRows);
  }

  /**
   * Transform malformed CSV where headers and values are concatenated
   */
  private transformMalformedAboutData(aboutData: any[]): any[] {
    const firstRow = aboutData[0];
    const firstRowKeys = Object.keys(firstRow);
    const firstKey = firstRowKeys[0] || '';
    const firstValue = firstRow[firstKey] || '';
    const valuesStr = firstValue.toString().trim();
    const cleanValuesStr = valuesStr.replace(/^value\s+/i, '').trim();
    
    const transformedData: any = {};
    
    // Extract values using regex patterns
    const nameMatch = cleanValuesStr.match(/^([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)/);
    if (nameMatch) transformedData.Name = nameMatch[1];
    
    const titleMatch = cleanValuesStr.match(/Full Stack Developer|Developer|Engineer|Software Engineer/);
    if (titleMatch) transformedData.Title = titleMatch[0];
    
    const locationMatch = cleanValuesStr.match(/([A-Z][a-z]+,\s+[A-Z][a-z]+\s+[A-Z][a-z]+)/);
    if (locationMatch) transformedData.Current_Location = locationMatch[1];
    
    const expMatch = cleanValuesStr.match(/(\d+\+)/);
    if (expMatch) transformedData['Experience (Years)'] = expMatch[1];
    
    const urlMatch = cleanValuesStr.match(/(https?:\/\/[^\s]+)/);
    if (urlMatch) transformedData.Profile_pic = urlMatch[0];
    
    const summaryMatch = cleanValuesStr.match(/Passionate[\s\S]+?(?=https?:\/\/|Bhagalpur|$)/);
    if (summaryMatch) transformedData.Summary = summaryMatch[0].trim();
    
    const urlParts = cleanValuesStr.split(/(https?:\/\/[^\s]+)/);
    if (urlParts.length > 2) {
      const afterUrlText = urlParts[2] || '';
      const permanentLocationMatch = afterUrlText.match(/([A-Z][a-z]+,\s+[A-Z][a-z]+)/);
      if (permanentLocationMatch) transformedData.Permament_Location = permanentLocationMatch[1];
    }
    
    // Get Active from second row
    let activeValue = 'TRUE';
    if (aboutData.length > 1) {
      const secondRow = aboutData[1];
      const secondRowKeys = Object.keys(secondRow);
      const secondRowFirstKey = secondRowKeys[0] || '';
      const secondRowFirstValue = secondRow[secondRowFirstKey] || '';
      
      if (secondRowFirstKey.toLowerCase().includes('active') &&
          secondRowFirstValue.toString().toUpperCase() === 'TRUE') {
        activeValue = 'TRUE';
      }
    }
    
    transformedData.Active = activeValue;
    return [transformedData];
  }

  /**
   * Transform normal Entity/value format
   */
  private transformEntityValueAboutData(aboutData: any[]): any[] {
    const transformedData: any = {};
    let activeValue = 'TRUE';
    
    aboutData.forEach((row: any) => {
      const entity = row.Entity || row.entity || row['Entity'] || row['entity'] || '';
      const value = row.value || row.Value || row.VALUE || row['value'] || row['Value'] || '';
      
      if (entity && entity.toString().trim()) {
        const entityKey = entity.toString().trim();
        
        if (entityKey.toLowerCase() === 'active') {
          activeValue = value.toString().trim().toUpperCase();
        } else if (entityKey === 'Name') {
          transformedData.Name = value;
        } else if (entityKey === 'Title' || entityKey === 'Title ') {
          transformedData.Title = value;
        } else if (entityKey === 'Current_Location') {
          transformedData.Current_Location = value;
        } else if (entityKey === 'Permament_Location' || entityKey === 'Permanent_Location') {
          transformedData.Permament_Location = value;
        } else if (entityKey === 'Experience (Years)') {
          transformedData['Experience (Years)'] = value;
        } else if (entityKey === 'Summary') {
          transformedData.Summary = value;
        } else if (entityKey === 'Profile_pic' || entityKey === 'Profile Pic') {
          transformedData.Profile_pic = value;
        } else if (entityKey.toLowerCase() === 'email') {
          transformedData.Email = value;
        } else {
          transformedData[entityKey] = value;
        }
      }
    });
    
    transformedData.Active = activeValue;
    return [transformedData];
  }

  /**
   * Get canonical sheet name for biodata variations
   * This ensures consistent lookup regardless of how the sheet name is formatted
   */
  private getCanonicalBiodataName(sheetName: string): string {
    const normalized = sheetName.toLowerCase().trim();
    if (normalized === 'biodata' || normalized === 'bio-data' || normalized === 'bio_data') {
      return 'bio_data';
    }
    return sheetName;
  }

  /**
   * Get component props for a sheet
   */
  getComponentProps(sheetName: string, portfolioData: PortfolioData): any {
    const normalized = sheetName.toLowerCase();
    const dataKeys = Object.keys(portfolioData);
    
    // For biodata, try to find using canonical name first
    let matchingKey: string | undefined;
    
    if (normalized.includes('biodata') || normalized.includes('bio-data') || normalized.includes('bio_data')) {
      const canonicalName = this.getCanonicalBiodataName(sheetName);
      // Try exact match with canonical name
      matchingKey = dataKeys.find(key => 
        key.toLowerCase() === canonicalName.toLowerCase()
      );
      // Try exact match with original name
      if (!matchingKey) {
        matchingKey = dataKeys.find(key => 
          key.toLowerCase() === normalized
        );
      }
      // Try variations
      if (!matchingKey) {
        matchingKey = dataKeys.find(key => {
          const keyLower = key.toLowerCase();
          return keyLower === 'bio_data' || keyLower === 'biodata' || keyLower === 'bio-data';
        });
      }
      // Try partial match
      if (!matchingKey) {
        matchingKey = dataKeys.find(key => {
          const keyLower = key.toLowerCase();
          return keyLower.includes('bio_data') || 
                 keyLower.includes('biodata') || 
                 keyLower.includes('bio-data');
        });
      }
    }
    
    // Find matching key for other sheets
    if (!matchingKey) {
      matchingKey = dataKeys.find(key => 
        key.toLowerCase() === normalized
      ) || dataKeys.find(key => 
        key.toLowerCase().includes(normalized) || normalized.includes(key.toLowerCase())
      );
    }
    
    // Special handling for About/Contacts
    if (!matchingKey && isAboutSheet(sheetName)) {
      matchingKey = dataKeys.find(key => {
        const keyLower = key.toLowerCase();
        return keyLower.includes('about') || 
               keyLower.includes('profile') || 
               keyLower.includes('personal') ||
               keyLower.includes('info');
      });
    }
    
    if (!matchingKey && normalized.includes('contact')) {
      matchingKey = dataKeys.find(key => key.toLowerCase().includes('contact'));
    }
    
    if (!matchingKey) {
      matchingKey = sheetName;
    }
    
    let sheetData = (portfolioData as any)[matchingKey];
    
    if (!Array.isArray(sheetData)) {
      sheetData = [];
    }
    
    // Transform About sheet if needed
    if (isAboutSheet(sheetName) && sheetData.length > 0) {
      const transformed = this.transformAboutData(sheetData);
      return {
        data: transformed,
        contacts: portfolioData.Contacts || [],
      };
    }
    
    // Handle Contacts
    if (normalized.includes('contact')) {
      return {
        data: sheetData,
      };
    }
    
    return {
      data: sheetData,
    };
  }
}

export const sheetDataService = new SheetDataService();
