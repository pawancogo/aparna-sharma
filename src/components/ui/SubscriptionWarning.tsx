/**
 * Reusable Subscription Warning Component
 * SOLID: Single Responsibility - Only handles subscription warning display
 * DRY: Reusable across components
 */

import { SubscriptionStatus } from '@/src/domain/models'

interface SubscriptionWarningProps {
  status: SubscriptionStatus;
  variant?: 'banner' | 'expired';
}

export const SubscriptionWarning = ({ status, variant = 'banner' }: SubscriptionWarningProps) => {
  if (variant === 'expired') {
    return (
      <div className="min-h-screen py-12 sm:py-16 lg:py-20 relative z-10 overflow-x-hidden pb-24 flex items-center justify-center">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="glass rounded-2xl shadow-2xl p-8 sm:p-10 border border-white/20 text-center">
            <div className="text-6xl mb-6">⏰</div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white mb-4 bg-gradient-to-r from-red-400 to-orange-400 bg-clip-text text-transparent">
              Subscription Expired
            </h1>
            <div className="w-24 h-1 bg-gradient-to-r from-red-400 to-orange-400 mx-auto rounded-full mb-6"></div>
            <p className="text-white/80 text-lg sm:text-xl mb-6">
              Your subscription has expired on <span className="font-semibold text-white" suppressHydrationWarning>{status.expiryDate}</span>
            </p>
            <p className="text-white/70 text-base mb-8">
              To continue using this service, please renew your subscription or contact support for assistance.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!status.isExpiringSoon || status.isExpired || status.daysRemaining === null) {
    return null;
  }

  return (
    <div className="mb-6 glass rounded-xl p-6 border border-orange-400/50 bg-gradient-to-br from-orange-500/20 to-yellow-500/20 backdrop-blur-sm">
      <div className="flex items-start gap-4">
        <div className="text-3xl flex-shrink-0">⚠️</div>
        <div className="flex-1">
          <h3 className="text-white font-bold text-lg mb-2">Subscription Expiring Soon</h3>
          <p className="text-white/90 text-sm mb-3">
            Your subscription will expire in <span className="font-semibold text-orange-300" suppressHydrationWarning>
              {status.daysRemaining} {status.daysRemaining === 1 ? 'day' : 'days'}
            </span> (on <span suppressHydrationWarning>{status.expiryDate}</span>).
          </p>
          <p className="text-white/80 text-sm">
            Please renew your subscription to continue using this service without interruption.
          </p>
        </div>
      </div>
    </div>
  );
};
