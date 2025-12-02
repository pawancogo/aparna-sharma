/**
 * Service Layer - Portfolio Card Data Extraction
 * SOLID: Single Responsibility - Handles portfolio card data extraction
 * Clean Architecture: Service layer
 */

import { PortfolioData, Contact } from '../types';
import { findAboutSheetKey } from '../utils/sheetUtils';
import { filterActiveRows } from '../utils/filterUtils';
import { emailService } from './emailService';

export interface PortfolioCardData {
  name: string;
  title: string;
  summary: string;
  profilePic: string;
  email: string;
  location: string;
  phone: string;
  linkedin: string;
  website: string;
  servicesDesc: string;
}

class PortfolioCardService {
  /**
   * Extract portfolio card data from portfolio data
   */
  extractCardData(portfolioData: PortfolioData): PortfolioCardData {
    const aboutSheetKey = findAboutSheetKey(portfolioData);
    const aboutData = (portfolioData as any)[aboutSheetKey] || [];
    const personalInfo = aboutData?.[0] || {};

    const name = personalInfo?.Name || personalInfo?.name || 'Portfolio';
    const title = personalInfo?.Title || personalInfo?.title || '';
    const summary = personalInfo?.Summary || personalInfo?.summary || '';
    const profilePic = emailService.extractProfilePic(personalInfo);
    const email = emailService.extractFromPersonalInfo(personalInfo);

    // Location
    const location = personalInfo?.Current_Location ||
                     personalInfo?.current_location ||
                     personalInfo['Current Location'] ||
                     personalInfo?.Location || 
                     personalInfo?.location ||
                     '';

    // Services description
    const servicesDesc = personalInfo?.Services ||
                         personalInfo?.services ||
                         personalInfo['Services'] ||
                         personalInfo['services'] ||
                         personalInfo?.Services_Description ||
                         personalInfo?.services_description ||
                         personalInfo['Services Description'] ||
                         '';

    // Extract contacts
    const contacts = portfolioData.Contacts || [];
    const activeContacts = filterActiveRows(contacts);
    const contact = activeContacts[0] || {};
    
    // Check if contacts are in new format
    const isNewFormat = activeContacts.length > 0 && ('name' in activeContacts[0] || 'Name' in activeContacts[0]);
    
    // Extract phone
    const phone = this.extractPhone(contacts, activeContacts, isNewFormat, personalInfo);
    
    // Extract social links
    const { linkedin, website } = this.extractSocialLinks(activeContacts, isNewFormat, contact);

    return {
      name,
      title,
      summary,
      profilePic,
      email,
      location,
      phone,
      linkedin,
      website,
      servicesDesc,
    };
  }

  /**
   * Extract phone number from contacts and personal info
   */
  private extractPhone(
    contacts: Contact[],
    activeContacts: Contact[],
    isNewFormat: boolean,
    personalInfo: any
  ): string {
    // Try personal info first
    const phoneFromPersonalInfo = personalInfo?.Phone || 
                                  personalInfo?.phone || 
                                  personalInfo?.Mobile || 
                                  personalInfo?.mobile ||
                                  personalInfo?.Contact_Number ||
                                  personalInfo?.contact_number ||
                                  personalInfo?.['Contact Number'] ||
                                  '';

    if (phoneFromPersonalInfo) {
      return phoneFromPersonalInfo;
    }

    // Try contacts
    if (isNewFormat) {
      const phoneContact = activeContacts.find((c: any) => {
        const name = (c.name || c.Name || '').toString().toLowerCase().trim();
        return name === 'phone' || 
               name === 'mobile' || 
               name === 'contact number' || 
               name === 'contact_number';
      });
      return phoneContact ? (phoneContact.value || phoneContact.Value || '').toString().trim() : '';
    } else {
      const contact = activeContacts[0] || {};
      return contact?.phone || 
             contact?.Phone || 
             contact?.mobile || 
             contact?.Mobile || 
             contact?.Contact_Number ||
             contact?.contact_number ||
             contact?.['Contact Number'] ||
             '';
    }
  }

  /**
   * Extract social links from contacts
   */
  private extractSocialLinks(
    activeContacts: Contact[],
    isNewFormat: boolean,
    contact: Contact
  ): { linkedin: string; website: string } {
    let linkedin = '';
    let website = '';
    
    if (isNewFormat) {
      activeContacts.forEach((c: any) => {
        const name = (c.name || c.Name || '').toString().toLowerCase().trim();
        const value = (c.value || c.Value || '').toString().trim();
        if (name === 'linkedin') {
          linkedin = value;
        } else if (name === 'website' || name === 'portfolio') {
          website = value;
        }
      });
    } else {
      linkedin = contact?.linkedin || contact?.Linkedin || '';
      website = contact?.website || 
                contact?.Website || 
                contact?.portfolio || 
                contact?.Portfolio || 
                '';
    }

    return { linkedin, website };
  }
}

export const portfolioCardService = new PortfolioCardService();
