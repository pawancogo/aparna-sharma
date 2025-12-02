/**
 * Reusable Subscription Countdown Component
 * SOLID: Single Responsibility - Only handles countdown display
 * DRY: Reusable across components
 */

import { SubscriptionStatus } from '@/src/domain/models'

interface SubscriptionCountdownProps {
  status: SubscriptionStatus;
  size?: 'desktop' | 'mobile';
}

export const SubscriptionCountdown = ({ status, size = 'desktop' }: SubscriptionCountdownProps) => {
  if (!status.isExpiringSoon || status.isExpired || status.daysRemaining === null || status.daysRemaining < 0) {
    return null;
  }

  const isMobile = size === 'mobile';
  const paddingClass = isMobile ? 'px-2.5 py-1.5' : 'px-3 py-1.5';
  const gapClass = isMobile ? 'gap-1.5' : 'gap-2';
  const textSizeClass = 'text-xs';

  return (
    <div className={`${paddingClass} ${isMobile ? 'min-h-[36px]' : ''} rounded-lg bg-gradient-to-r from-orange-500/80 via-red-500/80 to-red-600/80 border-2 border-red-400 backdrop-blur-sm shadow-xl urgent-alert flex items-center`} suppressHydrationWarning>
      <div className={`flex items-center ${gapClass}`}>
        <span className={`text-yellow-300 ${textSizeClass} font-bold animate-bounce drop-shadow-lg`}>⏰</span>
        <div className={`text-white ${textSizeClass} font-extrabold whitespace-nowrap`}>
          <span className="text-white" suppressHydrationWarning>{status.daysRemaining}</span>{' '}
          <span className="text-white/90" suppressHydrationWarning>{status.daysRemaining === 1 ? 'day' : 'days'} left</span>
        </div>
      </div>
    </div>
  );
};
