/**
 * Service Layer - Error Display Business Logic
 * SOLID: Single Responsibility - Handles error categorization and display
 * Clean Architecture: Service layer
 */

export interface ErrorInfo {
  type: 'notFound' | 'accessDenied' | 'timeout' | 'networkError' | 'unknown';
  title: string;
  troubleshooting: string[];
}

class ErrorDisplayService {
  /**
   * Categorize error and get display information
   */
  getErrorInfo(error: string, sheetName: string = 'sheet'): ErrorInfo {
    const lowerError = error.toLowerCase();
    
    const isNotFound = lowerError.includes('not found') || lowerError.includes('404');
    const isAccessDenied = lowerError.includes('access denied') || 
                          lowerError.includes('403') || 
                          lowerError.includes('not publicly accessible');
    const isTimeout = lowerError.includes('timeout');
    const isNetworkError = lowerError.includes('network error');
    
    if (isNotFound) {
      return {
        type: 'notFound',
        title: 'Sheet Not Found',
        troubleshooting: [
          `Make sure the "${sheetName}" sheet exists in your Google Sheets`,
          'Check that the sheet name is spelled correctly',
          'Verify your sheet configuration',
        ],
      };
    }
    
    if (isAccessDenied) {
      return {
        type: 'accessDenied',
        title: 'Unable to Access Sheet',
        troubleshooting: [
          'Make sure your Google Sheet is shared publicly',
          'Check that sharing is set to "Anyone with the link can view"',
          'Verify your sheet ID is correct',
        ],
      };
    }
    
    if (isTimeout) {
      return {
        type: 'timeout',
        title: 'Request Taking Too Long',
        troubleshooting: [
          'Check your internet connection',
          'Try refreshing the page',
          'The sheet might be taking longer to load - please wait',
        ],
      };
    }
    
    if (isNetworkError) {
      return {
        type: 'networkError',
        title: 'Connection Problem',
        troubleshooting: [
          'Check your internet connection',
          'Make sure you can access Google Sheets',
          'Try refreshing the page',
        ],
      };
    }
    
    return {
      type: 'unknown',
      title: 'Unable to Load Data',
      troubleshooting: [
        'Check your sheet configuration',
        'Make sure your Google Sheet is set up correctly',
        'Try refreshing the page',
      ],
    };
  }
}

export const errorDisplayService = new ErrorDisplayService();
