import { sheetRepository } from '../repositories';
import { PortfolioData } from '../types';
import { sheetDataService } from './sheetDataService';
import { getOptionalEnvVar } from '../utils/envUtils';
import { loadDummyData } from '../data';

// Check for MASTER_SHEET_ID (server-side only for security - never expose to client)
const MASTER_SHEET_ID = getOptionalEnvVar('MASTER_SHEET_ID');

/**
 * Service Layer - Profile Business Logic
 * SOLID: Single Responsibility - Handles profile-related business logic
 * Clean Architecture: Service layer - business logic and transformations
 */
class ProfileService {

  /**
   * Fetch initial profile data directly from master sheet
   * Uses dummy data if MASTER_SHEET_ID is not set
   * For real Google Sheets, loads all sheets to match dummy data behavior
   */
  async fetchMasterSheetData(): Promise<PortfolioData> {
    // If SHEET_ID is not set, use dummy data (for static builds or development)
    if (!MASTER_SHEET_ID) {
      return loadDummyData();
    }

    // For real Google Sheets, load all sheets to match dummy data behavior
    try {
      const [
        metaData,
        aboutData,
        contactsData,
        skillsData,
        experienceData,
        projectsData,
        servicesData,
        achievementsData,
        biodataData
      ] = await Promise.all([
        this.fetchSheetSafe(MASTER_SHEET_ID, 'Meta'),
        this.fetchSheetSafe(MASTER_SHEET_ID, 'About'),
        this.fetchSheetSafe(MASTER_SHEET_ID, 'Contacts'),
        this.fetchSheetSafe(MASTER_SHEET_ID, 'Skills'),
        this.fetchSheetSafe(MASTER_SHEET_ID, 'Experience'),
        this.fetchSheetSafe(MASTER_SHEET_ID, 'Projects'),
        this.fetchSheetSafe(MASTER_SHEET_ID, 'Services'),
        this.fetchSheetSafe(MASTER_SHEET_ID, 'Achievements'),
        this.fetchSheetSafe(MASTER_SHEET_ID, 'Biodata'),
      ]);
      
      // Transform About data from Entity/value format (About MUST be Entity/Value)
      const transformedAboutData = this.transformAboutData(aboutData);
      
      return {
        Meta: metaData,
        About: transformedAboutData,
        Contacts: contactsData,
        Skills: skillsData,
        Experience: experienceData,
        Projects: projectsData,
        Services: servicesData,
        Achievements: achievementsData,
        Biodata: biodataData,
      };
    } catch (error) {
      // Fallback to essential sheets only if loading all fails
      const [metaData, aboutData, contactsData] = await Promise.all([
        this.fetchSheetSafe(MASTER_SHEET_ID, 'Meta'),
        this.fetchSheetSafe(MASTER_SHEET_ID, 'About'),
        this.fetchSheetSafe(MASTER_SHEET_ID, 'Contacts'),
      ]);
      
      const transformedAboutData = this.transformAboutData(aboutData);
      
      return {
        Meta: metaData,
        About: transformedAboutData,
        Contacts: contactsData,
      };
    }
  }


  /**
   * Fetch a specific sheet by name from master sheet
   * Uses dummy data if MASTER_SHEET_ID is not configured
   */
  async fetchSheetByName(sheetName: string): Promise<any[]> {
    // Always use master sheet ID
    if (!MASTER_SHEET_ID || MASTER_SHEET_ID === 'dummy_sheet_id') {
      return this.getDummySheetData(sheetName);
    }
    
    return sheetRepository.fetchSheetData(MASTER_SHEET_ID, sheetName);
  }

  /**
   * Get dummy sheet data from local files
   */
  private async getDummySheetData(sheetName: string): Promise<any[]> {
    const normalizedName = sheetName.toLowerCase().trim();
    
    try {
      switch (normalizedName) {
        case 'meta':
          const { meta } = await import('../data/meta');
          return meta;
        case 'about':
          const { about } = await import('../data/about');
          return about;
        case 'contacts':
          const { contacts } = await import('../data/contacts');
          return contacts;
        case 'skills':
          const { skills } = await import('../data/skills');
          return skills;
        case 'experience':
          const { experience } = await import('../data/experience');
          return experience;
        case 'projects':
          const { projects } = await import('../data/projects');
          return projects;
        case 'services':
          const { services } = await import('../data/services');
          return services;
        case 'achievements':
          const { achievements } = await import('../data/achievements');
          return achievements;
        case 'biodata':
        case 'bio_data':
          const { biodata } = await import('../data/biodata');
          return biodata;
        case 'profile':
          const { profile } = await import('../data/profile');
          return profile;
        default:
          return [];
      }
    } catch (error) {
      console.error(`Error loading dummy data for ${sheetName}:`, error);
      return [];
    }
  }

  /**
   * Fetch sheet with error handling (returns empty array on error)
   */
  private async fetchSheetSafe(sheetId: string, sheetName: string): Promise<any[]> {
    try {
      return await sheetRepository.fetchSheetData(sheetId, sheetName);
    } catch (error) {
      console.error(`Error fetching ${sheetName}:`, error);
      return [];
    }
  }

  /**
   * Transform About sheet from Entity/value format to object format
   */
  private transformAboutData(aboutData: any[]): any[] {
    return sheetDataService.transformAboutData(aboutData);
  }
}

export const profileService = new ProfileService();
