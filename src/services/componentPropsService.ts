/**
 * Service Layer - Component Props Preparation
 * SOLID: Single Responsibility - Handles component props preparation
 * Clean Architecture: Service layer
 */

import { PortfolioData } from '../types';
import { getComponentProps } from '../utils/componentMapper';

export interface PreparedProps {
  data: any[];
  error?: string;
  [key: string]: any;
}

class ComponentPropsService {
  /**
   * Prepare props for a component with error handling
   */
  prepareProps(
    sheetName: string,
    portfolioData: PortfolioData,
    sheetErrors: Map<string, string>
  ): PreparedProps {
    try {
      let props = getComponentProps(sheetName, portfolioData);
      
      // Ensure props.data is always an array
      if (props && typeof props === 'object' && !Array.isArray(props.data)) {
        props = { ...props, data: [] };
      }
      
      // Add error information if available
      const sheetError = sheetErrors.get(sheetName);
      if (sheetError) {
        props = { ...props, error: sheetError };
      }
      
      return props as PreparedProps;
    } catch (error: any) {
      return {
        data: [],
        error: error?.message || 'Unknown error',
      };
    }
  }
}

export const componentPropsService = new ComponentPropsService();
