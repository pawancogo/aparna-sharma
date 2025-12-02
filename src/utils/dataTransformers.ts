import { Contact } from '../types';
import { toTitleCase } from './textUtils';
import { getValueWithFallback } from './dataFallbacks';

/**
 * Transform contact data from sheet format to UI format
 * DRY: Shared transformation logic for contacts
 */
export interface ContactItem {
  label: string;
  value: string;
  icon: string;
  link: string | null;
}

/**
 * Determine if a value is a link and generate appropriate link URL
 */
function generateLink(value: string): string | null {
  if (!value) return null;
  
  const trimmedValue = value.trim();
  
  if (trimmedValue.includes('@')) {
    return `mailto:${trimmedValue}`;
  }
  
  if (/^[\d\s\-\+\(\)]+$/.test(trimmedValue)) {
    return `tel:${trimmedValue}`;
  }
  
  if (trimmedValue.startsWith('http://') || trimmedValue.startsWith('https://')) {
    return trimmedValue;
  }
  
  return null;
}

/**
 * Transform contacts from sheet format (new format: name/value/icon)
 */
export function transformContacts(contacts: Contact[]): ContactItem[] {
  if (!contacts || contacts.length === 0) return [];
  
  return contacts
    .filter(contact => {
      const active = contact.Active || contact.active || contact.ACTIVE || '';
      return active.toString().toUpperCase() === 'TRUE' || active.toString() === '1';
    })
    .map((row: any) => {
      const name = (row.name || row.Name || '').toString().trim();
      const value = (row.value || row.Value || '').toString().trim();
      const icon = (row.icon || row.Icon || '').toString().trim();
      
      return {
        label: toTitleCase(name),
        value: value,
        icon: icon,
        link: generateLink(value),
      };
    })
    .filter(item => item.value && item.label);
}

/**
 * Get field value from object with multiple key variations
 * Uses getValueWithFallback for consistency
 */
export function getFieldValue(obj: any, fieldName: string, fallback: string = ''): string {
  const variations = [
    fieldName,
    fieldName.toLowerCase(),
    fieldName.toUpperCase(),
    fieldName.replace(/_/g, ' '),
    fieldName.replace(/_/g, '-'),
  ];
  return getValueWithFallback(obj, variations, fallback);
}
