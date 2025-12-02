/**
 * Authentication Service
 * Validates environment variables (name, email, mobile) against sheet data
 * SOLID: Single Responsibility - Handles authentication validation
 * Clean Architecture: Service layer
 */

import { getOptionalEnvVar } from '../utils/envUtils';
import { sheetRepository } from '../repositories';

interface AuthCredentials {
  name: string;
  email: string;
  mobile: string;
}

interface AuthValidationResult {
  isAuthenticated: boolean;
  reason?: string;
}

class AuthenticationService {
  /**
   * Get authentication credentials from environment variables
   */
  private getAuthCredentials(): AuthCredentials | null {
    // Try both with and without AUTH_ prefix
    const name = getOptionalEnvVar('AUTH_NAME') || getOptionalEnvVar('NAME');
    const email = getOptionalEnvVar('AUTH_EMAIL') || getOptionalEnvVar('EMAIL');
    const mobile = getOptionalEnvVar('AUTH_MOBILE') || getOptionalEnvVar('MOBILE') || getOptionalEnvVar('MOBILE_NO') || getOptionalEnvVar('MOB_NO');

    if (!name || !email || !mobile) {
      return null;
    }

    return {
      name: name.trim().toLowerCase(),
      email: email.trim().toLowerCase(),
      mobile: this.normalizeMobile(mobile.trim()),
    };
  }

  /**
   * Normalize mobile number (remove spaces, dashes, etc.)
   */
  private normalizeMobile(mobile: string): string {
    return mobile.replace(/[\s\-\(\)\+]/g, '').toLowerCase();
  }

  /**
   * Extract value from sheet row (handles various column name formats)
   */
  private extractValue(row: any, possibleKeys: string[]): string {
    for (const key of possibleKeys) {
      const value = row[key] || row[key.toLowerCase()] || row[key.toUpperCase()];
      if (value && String(value).trim()) {
        return String(value).trim();
      }
    }
    return '';
  }

  /**
   * Validate credentials against sheet data
   * Checks Meta sheet first, then About sheet, then Contacts sheet
   */
  async validateAuthentication(): Promise<AuthValidationResult> {
    const credentials = this.getAuthCredentials();

    // Missing credentials should block access when real sheet data is in use
    if (!credentials) {
      return {
        isAuthenticated: false,
        reason: 'Missing authentication credentials (AUTH_NAME, AUTH_EMAIL, AUTH_MOBILE)',
      };
    }

    const sheetId = getOptionalEnvVar('MASTER_SHEET_ID');
    if (!sheetId) {
      // If no sheet ID, allow access (for development/dummy data)
      return { isAuthenticated: true };
    }

    try {
      // OPTIMIZED: Fetch all sheets in parallel for faster validation
      // This reduces time complexity from O(n) sequential to O(1) parallel
      const [metaData, aboutData, contactsData, authData] = await Promise.all([
        this.fetchSheetSafe(sheetId, 'Meta'),
        this.fetchSheetSafe(sheetId, 'About'),
        this.fetchSheetSafe(sheetId, 'Contacts'),
        this.fetchSheetSafe(sheetId, 'Auth'),
      ]);

      // Check sheets in order of likelihood (Meta is most common)
      // Early exit on first match for better performance
      if (this.validateAgainstSheet(metaData, credentials)) {
        return { isAuthenticated: true };
      }
      if (this.validateAgainstSheet(aboutData, credentials)) {
        return { isAuthenticated: true };
      }
      if (this.validateAgainstSheet(contactsData, credentials)) {
        return { isAuthenticated: true };
      }
      if (this.validateAgainstSheet(authData, credentials)) {
        return { isAuthenticated: true };
      }

      // No match found
      return {
        isAuthenticated: false,
        reason: 'Authentication credentials do not match sheet data',
      };
    } catch (error) {
      console.error('❌ Authentication validation error:', error);
      // On error, deny access for security
      return {
        isAuthenticated: false,
        reason: 'Failed to validate authentication',
      };
    }
  }

  /**
   * Validate credentials against a sheet's data
   * Handles both Entity/Value format (like About sheet) and column-based format
   */
  private validateAgainstSheet(sheetData: any[], credentials: AuthCredentials): boolean {
    if (!sheetData || sheetData.length === 0) {
      return false;
    }

    // Check if sheet is in Entity/Value format (like About sheet)
    const firstRow = sheetData[0];
    const hasEntityColumn = 'Entity' in firstRow || 'entity' in firstRow;
    const hasValueColumn = 'value' in firstRow || 'Value' in firstRow;

    if (hasEntityColumn && hasValueColumn) {
      // Entity/Value format - extract values from Entity/Value pairs
      let sheetName = '';
      let sheetEmail = '';
      let sheetMobile = '';

      for (const row of sheetData) {
        const entity = this.extractValue(row, ['Entity', 'entity', 'ENTITY']);
        const value = this.extractValue(row, ['Value', 'value', 'VALUE']);

        if (!entity || !value) continue;

        const entityLower = entity.toLowerCase().trim();

        // Check for name
        if (entityLower === 'name' || entityLower.includes('name')) {
          sheetName = value;
        }
        // Check for email
        else if (entityLower === 'email' || entityLower.includes('email') || entityLower === 'e-mail') {
          sheetEmail = value;
        }
        // Check for mobile/phone
        else if (
          entityLower === 'mobile' ||
          entityLower.includes('mobile') ||
          entityLower === 'phone' ||
          entityLower.includes('phone') ||
          entityLower === 'mob no' ||
          entityLower.includes('mob')
        ) {
          sheetMobile = value;
        }
      }

      // Normalize values for comparison
      const normalizedSheetName = sheetName.toLowerCase().trim();
      const normalizedSheetEmail = sheetEmail.toLowerCase().trim();
      const normalizedSheetMobile = this.normalizeMobile(sheetMobile);

      // Check if all three match
      if (
        normalizedSheetName === credentials.name &&
        normalizedSheetEmail === credentials.email &&
        normalizedSheetMobile === credentials.mobile
      ) {
        return true;
      }
    } else {
      // Column-based format - check each row
      for (const row of sheetData) {
        const sheetName = this.extractValue(row, ['Name', 'name', 'Entity', 'entity', 'NAME']);
        const sheetEmail = this.extractValue(row, ['Email', 'email', 'EMAIL', 'E-mail', 'e-mail']);
        const sheetMobile = this.extractValue(row, [
          'Mobile',
          'mobile',
          'MOBILE',
          'Mobile No',
          'mobile_no',
          'MOBILE_NO',
          'mobile_number',
          'Mobile Number',
          'MOBILE_NUMBER',
          'Phone',
          'phone',
          'PHONE',
          'Mob No',
          'mob_no',
          'MOB_NO',
        ]);

        // Normalize values for comparison
        // Use .trim() for consistency with Entity/Value format and credentials normalization
        const normalizedSheetName = sheetName.toLowerCase().trim();
        const normalizedSheetEmail = sheetEmail.toLowerCase().trim();
        const normalizedSheetMobile = this.normalizeMobile(sheetMobile);

        // Check if all three match
        if (
          normalizedSheetName === credentials.name &&
          normalizedSheetEmail === credentials.email &&
          normalizedSheetMobile === credentials.mobile
        ) {
          return true;
        }
      }
    }

    return false;
  }

  /**
   * Fetch sheet with error handling
   */
  private async fetchSheetSafe(sheetId: string, sheetName: string): Promise<any[]> {
    try {
      return await sheetRepository.fetchSheetData(sheetId, sheetName);
    } catch (error) {
      // Return empty array if sheet doesn't exist or fails
      return [];
    }
  }

  /**
   * Check if authentication is required (i.e., if any auth env vars are set)
   */
  isAuthenticationRequired(): boolean {
    const credentials = this.getAuthCredentials();
    return credentials !== null;
  }
}

export const authenticationService = new AuthenticationService();

