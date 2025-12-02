import { ComponentType } from 'react'
import About from '../page-components/About'
import Skills from '../page-components/Skills'
import Experience from '../page-components/Experience'
import Projects from '../page-components/Projects'
import Services from '../page-components/Services'
import Achievements from '../page-components/Achievements'
import Contacts from '../page-components/Contacts'
import Biodata from '../page-components/Biodata'
import { PortfolioData } from '../types';
import { normalizeSheetName } from '../services/routingService';
import { sheetDataService } from '../services/sheetDataService';
import { isAboutSheet } from './sheetUtils';

// Get component for a sheet name dynamically
export function getComponentForSheet(sheetName: string): ComponentType<any> | null {
  const normalized = normalizeSheetName(sheetName).toLowerCase();
  
  // Map common sheet patterns to components
  if (isAboutSheet(sheetName)) {
    return About;
  }
  
  if (normalized.includes('skill')) {
    return Skills;
  }
  
  if (normalized.includes('experience') || normalized.includes('work')) {
    return Experience;
  }
  
  if (normalized.includes('project')) {
    return Projects;
  }
  
  if (normalized.includes('service')) {
    return Services;
  }
  
  if (normalized.includes('achievement') || normalized.includes('award')) {
    return Achievements;
  }
  
  if (normalized.includes('contact')) {
    return Contacts;
  }
  
  if (normalized.includes('biodata') || normalized.includes('bio-data') || normalized.includes('bio_data')) {
    return Biodata;
  }
  
  // Default to null if no match
  return null;
}

// Get props for a component based on sheet name and portfolio data
// Clean Architecture: Delegates transformation to service layer
export function getComponentProps(sheetName: string, portfolioData: PortfolioData): any {
  return sheetDataService.getComponentProps(sheetName, portfolioData);
}
