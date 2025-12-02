import { useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { subscriptionService } from '../services/subscriptionService'

export function useSubscriptionRedirect() {
  const router = useRouter()
  const pathname = usePathname()
  const subscriptionStatus = subscriptionService.getStatus()

  useEffect(() => {
    if (subscriptionStatus.isExpired && !pathname?.includes('/website-inquiry')) {
      router.replace('/website-inquiry')
    }
  }, [subscriptionStatus.isExpired, pathname, router])
}
