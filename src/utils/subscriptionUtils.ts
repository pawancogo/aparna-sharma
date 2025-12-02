/**
 * Parse subscription date from various formats
 * Supports: YYYY-MM-DD, MM/DD/YYYY, MM/DD/YY, DD/MM/YYYY, DD/MM/YY, MM-DD-YY, MM-DD-YYYY, DD-MM-YY, DD-MM-YYYY
 */
export const parseSubscriptionDate = (dateString: string): Date | null => {
  try {
    // Try YYYY-MM-DD format first
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
      return new Date(dateString);
    }
    
    // Try formats with '/' separator
    if (dateString.includes('/')) {
      const parts = dateString.split('/');
      if (parts.length === 3) {
        const part1 = parseInt(parts[0], 10);
        const part2 = parseInt(parts[1], 10);
        let year = parseInt(parts[2], 10);
        
        // Handle 2-digit year (assume 2000-2099)
        if (year < 100) {
          year += 2000;
        }
        
        // Determine if it's MM/DD or DD/MM format
        // If first part > 12, it must be DD/MM format
        // If second part > 12, it must be MM/DD format
        // Otherwise, try MM/DD first (US format), then DD/MM (international format)
        let month: number;
        let day: number;
        
        if (part1 > 12 && part2 <= 12) {
          // DD/MM format (e.g., 25/11/25)
          day = part1;
          month = part2 - 1; // Month is 0-indexed
        } else if (part2 > 12 && part1 <= 12) {
          // MM/DD format (e.g., 11/25/25)
          month = part1 - 1; // Month is 0-indexed
          day = part2;
        } else {
          // Both parts <= 12, ambiguous - try MM/DD first (US format)
          // But if day > 31, it must be MM/DD
          if (part1 > 31) {
            // Must be MM/DD
            month = part1 - 1;
            day = part2;
          } else if (part2 > 31) {
            // Must be DD/MM
            day = part1;
            month = part2 - 1;
          } else {
            // Ambiguous - default to MM/DD (US format)
            month = part1 - 1;
            day = part2;
          }
        }
        
        return new Date(year, month, day);
      }
    }
    
    // Try formats with '-' separator
    if (dateString.includes('-') && !/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
      const parts = dateString.split('-');
      if (parts.length === 3) {
        const part1 = parseInt(parts[0], 10);
        const part2 = parseInt(parts[1], 10);
        let year = parseInt(parts[2], 10);
        
        // Handle 2-digit year (assume 2000-2099)
        if (year < 100) {
          year += 2000;
        }
        
        // Determine if it's MM-DD or DD-MM format
        let month: number;
        let day: number;
        
        if (part1 > 12 && part2 <= 12) {
          // DD-MM format (e.g., 25-11-25)
          day = part1;
          month = part2 - 1; // Month is 0-indexed
        } else if (part2 > 12 && part1 <= 12) {
          // MM-DD format (e.g., 11-25-25)
          month = part1 - 1; // Month is 0-indexed
          day = part2;
        } else {
          // Both parts <= 12, ambiguous - default to MM-DD
          month = part1 - 1;
          day = part2;
        }
        
        return new Date(year, month, day);
      }
    }
    
    // Fallback to default Date parsing
    return new Date(dateString);
  } catch (error) {
    console.error('Error parsing subscription date:', error);
    return null;
  }
};

/**
 * Get subscription status from expiry date
 */
export interface SubscriptionStatus {
  isExpired: boolean;
  daysRemaining: number | null;
  isExpiringSoon: boolean;
}

/**
 * Get subscription status from expiry date
 * @param subscriptionExpiryDate - The expiry date string
 * @param warningDaysThreshold - Number of days before expiry to show warning (optional, defaults to 30 or NEXT_PUBLIC_SUBSCRIPTION_WARNING_DAYS)
 * @returns Subscription status with expiry information
 * IMPORTANT: Returns safe default on server to prevent hydration mismatch
 */
export const getSubscriptionStatus = (
  subscriptionExpiryDate?: string,
  warningDaysThreshold?: number
): SubscriptionStatus => {
  if (!subscriptionExpiryDate) {
    return { isExpired: false, daysRemaining: null, isExpiringSoon: false };
  }

  // Return safe default on server to prevent hydration mismatch
  // Date calculations can differ between server and client due to timezone differences
  if (typeof window === 'undefined') {
    return { isExpired: false, daysRemaining: null, isExpiringSoon: false };
  }

  // Get warning threshold from env var or use default/parameter
  const defaultThreshold = 30
  const envThreshold = process.env.NEXT_PUBLIC_SUBSCRIPTION_WARNING_DAYS || process.env.SUBSCRIPTION_WARNING_DAYS
  const threshold = warningDaysThreshold ?? (envThreshold ? parseInt(String(envThreshold), 10) : defaultThreshold)
  
  // Validate threshold (must be positive number)
  const validThreshold = isNaN(threshold) || threshold < 0 ? defaultThreshold : threshold;

  try {
    const expiryDate = parseSubscriptionDate(subscriptionExpiryDate);
    
    if (!expiryDate || isNaN(expiryDate.getTime())) {
      console.error('Invalid subscription expiry date format:', subscriptionExpiryDate);
      return { isExpired: false, daysRemaining: null, isExpiringSoon: false };
    }
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    expiryDate.setHours(0, 0, 0, 0);
    
    const daysUntilExpiry = Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    return {
      isExpired: expiryDate < today,
      daysRemaining: daysUntilExpiry,
      isExpiringSoon: daysUntilExpiry <= validThreshold && daysUntilExpiry >= 0
    };
  } catch (error) {
    console.error('Error checking subscription status:', error);
    return { isExpired: false, daysRemaining: null, isExpiringSoon: false };
  }
};

/**
 * Check if subscription is expired (simple boolean check)
 */
export const isSubscriptionExpired = (subscriptionExpiryDate?: string): boolean => {
  const status = getSubscriptionStatus(subscriptionExpiryDate);
  return status.isExpired;
};
