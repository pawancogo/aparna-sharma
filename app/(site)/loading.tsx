import { LoadingSpinner } from '@/src/utils/uiHelpers'

export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <LoadingSpinner message="Loading..." />
    </div>
  )
}



