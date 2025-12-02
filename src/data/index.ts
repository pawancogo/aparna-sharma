import { PortfolioData } from '../types';
import { meta } from './meta';
import { about } from './about';
import { contacts } from './contacts';
import { skills } from './skills';
import { experience } from './experience';
import { projects } from './projects';
import { services } from './services';
import { achievements } from './achievements';
import { biodata } from './biodata';
import { sheetDataService } from '../services/sheetDataService';

/**
 * Load dummy data from local TypeScript files
 * 
 * This is used when MASTER_SHEET_ID is not provided (development mode or static builds)
 * 
 * Data files location: src/data/*.ts
 * - meta.ts
 * - about.ts
 * - contacts.ts
 * - skills.ts
 * - experience.ts
 * - projects.ts
 * - services.ts
 * - achievements.ts
 * - biodata.ts
 */
export async function loadDummyData(): Promise<PortfolioData> {
  // Transform About data from Entity/value format (About MUST be Entity/Value)
  const transformedAboutData = sheetDataService.transformAboutData(about);
  
  return {
    Meta: meta,
    About: transformedAboutData,
    Contacts: contacts,
    Skills: skills,
    Experience: experience,
    Projects: projects,
    Services: services,
    Achievements: achievements,
    Biodata: biodata,
  };
}
