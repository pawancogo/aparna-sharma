/**
 * Service Layer - Project Data Processing
 * SOLID: Single Responsibility - Handles project data transformation and validation
 * Clean Architecture: Service layer - business logic
 */

import { Project } from '../types';
import { safeArray } from '../utils/dataFallbacks';
import { filterActiveRows } from '../utils/filterUtils';

class ProjectDataService {
  /**
   * Process and validate projects data
   */
  processProjectsData(data: Project[]): Project[] {
    const safeData = safeArray<Project>(data);
    // Filter to show only active rows (__EMPTY columns are fixed at repository level)
    return filterActiveRows(safeData);
  }

  /**
   * Get gradient color for project card
   */
  getGradientColor(index: number): string {
    const gradientColors = [
      'from-blue-500 to-cyan-500',
      'from-purple-500 to-pink-500',
      'from-green-500 to-emerald-500',
      'from-orange-500 to-red-500',
      'from-yellow-500 to-orange-500',
      'from-indigo-500 to-purple-500',
    ];
    return gradientColors[index % gradientColors.length];
  }
}

export const projectDataService = new ProjectDataService();

