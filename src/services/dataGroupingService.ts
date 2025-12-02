/**
 * Service Layer - Data Grouping Business Logic
 * SOLID: Single Responsibility - Handles data grouping operations
 * Clean Architecture: Service layer
 */

class DataGroupingService {
  /**
   * Group items by a specific field
   */
  groupBy<T>(items: T[], getKey: (item: T) => string): Record<string, T[]> {
    const grouped: Record<string, T[]> = {};
    
    items.forEach(item => {
      const key = getKey(item);
      if (!grouped[key]) {
        grouped[key] = [];
      }
      grouped[key].push(item);
    });
    
    return grouped;
  }

  /**
   * Get gradient colors for cards (cycled by index)
   */
  getGradientColor(index: number, gradients: string[]): string {
    return gradients[index % gradients.length];
  }

  /**
   * Default gradient colors
   */
  getDefaultGradients(): string[] {
    return [
      'from-blue-500 to-cyan-500',
      'from-purple-500 to-pink-500',
      'from-green-500 to-emerald-500',
      'from-orange-500 to-red-500',
      'from-yellow-500 to-orange-500',
    ];
  }
}

export const dataGroupingService = new DataGroupingService();
