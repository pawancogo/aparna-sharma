'use client'

/**
 * Footer Component
 * SOLID: Single Responsibility - Only handles footer UI
 * Clean Architecture: Presentation layer
 * OPTIMIZED: Memoized to prevent unnecessary re-renders
 */

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, useEffect, memo, useMemo } from 'react'
import { buildNavPath } from '@/src/services/routingService'
import { subscriptionService } from '@/src/services/subscriptionService'
import { contactService } from '@/src/services/contactService'
import { SubscriptionStatus } from '@/src/domain/models'

const Footer = () => {
  // OPTIMIZED: Memoize current year to prevent recalculation
  const currentYear = useMemo(() => new Date().getFullYear(), [])
  const pathname = usePathname()
  // OPTIMIZED: Memoize isFormPage check
  const isFormPage = useMemo(() => pathname?.includes('/website-inquiry'), [pathname])
  const [subscriptionStatus, setSubscriptionStatus] = useState<SubscriptionStatus>({
    isExpired: false,
    daysRemaining: null,
    isExpiringSoon: false,
    expiryDate: null,
  })
  
  // OPTIMIZED: Memoize contact config
  const contactConfig = useMemo(() => contactService.getConfig(), []);
  
  // Get subscription status client-side only to prevent hydration mismatch
  useEffect(() => {
    setSubscriptionStatus(subscriptionService.getStatus())
  }, [])
  
  // OPTIMIZED: Memoize inquiry link visibility
  const showInquiryLink = useMemo(
    () => contactConfig.hasContactMethod && !subscriptionStatus.isExpired,
    [contactConfig.hasContactMethod, subscriptionStatus.isExpired]
  );
  
  // OPTIMIZED: Memoize inquiry path
  const inquiryPath = useMemo(() => buildNavPath('/website-inquiry'), []);

  return (
    <footer className="glass border-t border-white/20 mt-auto relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row items-center gap-4 justify-center">
          <div className="flex flex-wrap items-center gap-4 justify-center">
            
            {!isFormPage && (
              <Link 
                href="/sheet-analysis"
                prefetch={false}
                className="text-white/70 hover:text-white transition-colors text-sm flex items-center gap-2"
              >
                <span>📊</span>
                <span>Sheet Analysis</span>
              </Link>
            )}
            
            {!isFormPage && showInquiryLink && (
              <div className="text-white/70 text-xs sm:text-sm text-center sm:text-left">
                Create your own portfolio{' '}
                <Link 
                  href={inquiryPath}
                  prefetch={false}
                  className="text-purple-300 hover:text-purple-200 underline transition-colors font-medium whitespace-nowrap"
                >
                  click here
                </Link>
              </div>
            )}
          </div>
          
          <p className="text-white/60 text-sm">
            © {currentYear} All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

// OPTIMIZED: Memoize Footer to prevent re-renders when pathname changes
// Footer only needs to re-render if pathname affects its content (isFormPage)
export default memo(Footer);
