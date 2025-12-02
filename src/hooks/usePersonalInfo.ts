import { useMemo } from 'react';
import { PortfolioData } from '../types';
import { extractPersonalInfo } from '../utils/sheetUtils';

/**
 * Custom hook for extracting personal info from portfolio data
 * SOLID: Single Responsibility - handles personal info extraction
 * DRY: Reusable across components
 */
export function usePersonalInfo(portfolioData: PortfolioData | null) {
  return useMemo(() => {
    if (!portfolioData) {
      return {
        personalInfo: {},
        name: 'Portfolio',
        title: '',
        summary: '',
        profilePic: '',
      };
    }

    const rawPersonalInfo = extractPersonalInfo(portfolioData);
    const personalInfo = rawPersonalInfo || {};

    const name = personalInfo?.Name || personalInfo?.name || 'Portfolio';
    const title = personalInfo?.Title || personalInfo?.title || '';
    const summary = personalInfo?.Summary || personalInfo?.summary || '';
    const profilePic = (
      personalInfo.Profile_pic || 
      personalInfo['Profile_pic'] || 
      personalInfo['profile pic'] || 
      personalInfo['Profile Pic'] || 
      personalInfo.profile_pic || 
      personalInfo.ProfilePic || 
      ''
    ).toString().trim().replace(/^["']|["']$/g, '');

    return {
      personalInfo,
      name,
      title,
      summary,
      profilePic,
    };
  }, [portfolioData]);
}


