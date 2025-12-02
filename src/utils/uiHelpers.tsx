import React from 'react';
import { LoadingSpinner as EnhancedLoadingSpinner } from '../components/ui/LoadingSpinner';

/**
 * Common UI helper functions
 * DRY: Shared UI utilities
 */

/**
 * Generate loading spinner JSX (Legacy - use LoadingSpinner component instead)
 * @deprecated Use LoadingSpinner from components/ui/LoadingSpinner.tsx
 */
export function LoadingSpinner({ message = 'Loading...' }: { message?: string }) {
  // Re-export from the new component for backward compatibility
  return <EnhancedLoadingSpinner message={message} />;
}

/**
 * Generate error display JSX
 */
export function ErrorDisplay({ 
  error, 
  onRetry 
}: { 
  error: string; 
  onRetry?: () => void;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center glass rounded-2xl p-8 max-w-lg">
        <div className="text-5xl mb-4">⚠️</div>
        <h2 className="text-white text-2xl font-bold mb-4">Profile Not Found</h2>
        <div className="bg-white/5 rounded-lg p-4 mb-4 border border-white/10">
          <p className="text-white/90 text-sm leading-relaxed whitespace-pre-line">
            {error}
          </p>
        </div>
        <div className="space-y-2 text-sm text-white/70">
          <p className="font-semibold text-white/80">What you can do:</p>
          <ul className="list-disc list-inside space-y-1 text-left max-w-md mx-auto">
            <li>Make sure your Google Sheet is configured correctly</li>
            <li>Ensure the Google Sheet is shared publicly</li>
            <li>Verify the sheet ID is correct</li>
            <li>Try refreshing the page</li>
          </ul>
        </div>
        {onRetry && (
          <div className="mt-6 flex gap-3 justify-center">
            <button
              onClick={onRetry}
              className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-2 rounded-lg font-semibold hover:from-purple-600 hover:to-pink-600 transition-colors"
            >
              Retry
            </button>
          </div>
        )}
        <div className="mt-6 flex gap-3 justify-center">
          <button
            onClick={() => window.location.href = '/'}
            className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-2 rounded-lg font-semibold hover:from-purple-600 hover:to-pink-600 transition-colors"
          >
            Go to Home
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Generate chevron right arrow SVG component
 */
export const ChevronRightIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5 text-white/40' }) => (
  <svg
    className={className}
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M9 5l7 7-7 7"
    />
  </svg>
);
