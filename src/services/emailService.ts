/**
 * Service Layer - Email Extraction Business Logic
 * SOLID: Single Responsibility - Handles email extraction from various sources
 * Clean Architecture: Service layer
 */

import { Contact, PersonalInfo } from '../types';

class EmailService {
  /**
   * Extract email from personal info (About sheet)
   */
  extractFromPersonalInfo(personalInfo?: PersonalInfo): string {
    if (!personalInfo) return '';
    
    const emailFields = [
      'Email', 'email', 'E-mail', 'e-mail', 'E_mail', 'e_mail',
      'Email', 'email', 'E-mail', 'e-mail', 'E_mail', 'e_mail',
    ];
    
    for (const field of emailFields) {
      const value = personalInfo[field];
      if (value && typeof value === 'string' && value.trim()) {
        return value.trim();
      }
    }
    
    return '';
  }

  /**
   * Extract email from contacts array
   */
  extractFromContacts(contacts?: Contact[]): string {
    if (!contacts || contacts.length === 0) return '';
    
    const contact = contacts[0];
    return (contact?.email || contact?.Email || '').toString().trim();
  }

  /**
   * Get display email (prefers personal info, falls back to contacts)
   */
  getDisplayEmail(personalInfo?: PersonalInfo, contacts?: Contact[]): string {
    const emailFromPersonalInfo = this.extractFromPersonalInfo(personalInfo);
    if (emailFromPersonalInfo) return emailFromPersonalInfo;
    
    return this.extractFromContacts(contacts);
  }

  /**
   * Extract profile picture from personal info
   */
  extractProfilePic(personalInfo?: PersonalInfo): string {
    if (!personalInfo) return '';
    
    const picFields = [
      'Profile_pic', 'ProfilePic', 'profile_pic', 'Profile Pic', 'profile pic',
      'ProfilePic', 'Profile_pic', 'profile_pic',
    ];
    
    for (const field of picFields) {
      const value = personalInfo[field];
      if (value && typeof value === 'string') {
        return value.trim().replace(/^["']|["']$/g, '');
      }
    }
    
    return '';
  }
}

export const emailService = new EmailService();
