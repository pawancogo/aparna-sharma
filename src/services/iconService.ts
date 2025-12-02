/**
 * Service Layer - Icon Mapping Business Logic
 * SOLID: Single Responsibility - Handles icon mapping
 * Clean Architecture: Service layer
 */

class IconService {
  private readonly defaultIconMap: Record<string, string> = {
    'about': '👤',
    'skills': '⚡',
    'experience': '💼',
    'projects': '🚀',
    'services': '🎯',
    'achievements': '🏆',
    'contacts': '📬',
  };

  /**
   * Get default icon for a normalized sheet name
   */
  getDefaultIcon(normalized: string): string {
    const key = normalized.toLowerCase();
    return this.defaultIconMap[key] || '📋';
  }

  /**
   * Get icon with fallback logic
   */
  getIcon(metaIcon: string | undefined, normalized: string): string {
    return metaIcon || this.getDefaultIcon(normalized);
  }
}

export const iconService = new IconService();
