/**
 * Service Layer - Subscription Business Logic
 * SOLID: Single Responsibility - Handles subscription-related business logic
 * Clean Architecture: Service layer
 */

import { getSubscriptionStatus } from '../utils/subscriptionUtils';
import { getOptionalEnvVar } from '../utils/envUtils';
import { SubscriptionStatus } from '../domain/models';

class SubscriptionService {
  /**
   * Get subscription expiry date from environment
   */
  getExpiryDate(): string | undefined {
    if (typeof window === 'undefined') {
      return (
        getOptionalEnvVar('NEXT_PUBLIC_SUBSCRIPTION_EXPIRY_DATE') ||
        getOptionalEnvVar('SUBSCRIPTION_EXPIRY_DATE')
      )
    }
    return process.env.NEXT_PUBLIC_SUBSCRIPTION_EXPIRY_DATE || undefined
  }

  /**
   * Get subscription status
   */
  getStatus(expiryDate?: string): SubscriptionStatus {
    const resolvedExpiryDate = expiryDate ?? this.getExpiryDate();
    const status = getSubscriptionStatus(resolvedExpiryDate);
    return {
      isExpired: status.isExpired,
      daysRemaining: status.daysRemaining,
      isExpiringSoon: status.isExpiringSoon,
      expiryDate: resolvedExpiryDate || null,
    };
  }

  /**
   * Check if subscription is expired
   */
  isExpired(expiryDate?: string): boolean {
    return this.getStatus(expiryDate).isExpired;
  }

  /**
   * Check if subscription is expiring soon
   */
  isExpiringSoon(expiryDate?: string): boolean {
    return this.getStatus(expiryDate).isExpiringSoon;
  }

  /**
   * Get days remaining
   */
  getDaysRemaining(expiryDate?: string): number | null {
    return this.getStatus(expiryDate).daysRemaining;
  }
}

export const subscriptionService = new SubscriptionService();
