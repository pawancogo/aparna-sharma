/**
 * Service Layer - Image Validation Business Logic
 * SOLID: Single Responsibility - Handles image URL validation
 * Clean Architecture: Service layer
 */

class ImageValidationService {
  private readonly placeholderPatterns = [
    'placeholder',
    'via.placeholder',
  ];

  private readonly imageExtensions = [
    '.jpg',
    '.jpeg',
    '.png',
    '.gif',
    '.webp',
    '.svg',
  ];

  private readonly validProtocols = [
    'http://',
    'https://',
    'data:',
    '//', // Protocol-relative URLs
  ];

  /**
   * Check if an image URL is a placeholder
   */
  isPlaceholder(imageUrl: string): boolean {
    if (!imageUrl || imageUrl.trim() === '') {
      return true;
    }

    const lowerUrl = imageUrl.toLowerCase();
    return this.placeholderPatterns.some(pattern => lowerUrl.includes(pattern));
  }

  /**
   * Check if an image URL is valid
   */
  isValidImageUrl(imageUrl: string): boolean {
    if (!imageUrl || imageUrl.trim() === '') {
      return false;
    }

    if (this.isPlaceholder(imageUrl)) {
      return false;
    }

    // Check for valid protocols
    const hasValidProtocol = this.validProtocols.some(protocol => 
      imageUrl.startsWith(protocol)
    );

    // Check for image extensions
    const hasImageExtension = this.imageExtensions.some(ext => 
      imageUrl.toLowerCase().includes(ext)
    );

    return hasValidProtocol || hasImageExtension;
  }
}

export const imageValidationService = new ImageValidationService();
