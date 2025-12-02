/**
 * Enhanced Loading Spinner Component
 * Modern, animated loading states with progress indicators
 */

import React from 'react';

interface LoadingSpinnerProps {
  message?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  fullScreen?: boolean;
  showProgress?: boolean;
  progress?: number; // 0-100
  variant?: 'default' | 'pulse' | 'dots' | 'bars';
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  message = 'Loading...',
  size = 'lg',
  fullScreen = true,
  showProgress = false,
  progress,
  variant = 'default'
}) => {
  const sizeClasses = {
    sm: 'h-8 w-8',
    md: 'h-12 w-12',
    lg: 'h-16 w-16',
    xl: 'h-24 w-24'
  };

  const spinnerSize = sizeClasses[size];

  const renderSpinner = () => {
    switch (variant) {
      case 'pulse':
        return (
          <div className="relative">
            <div className={`${spinnerSize} rounded-full bg-gradient-to-r from-purple-500 to-pink-500 animate-pulse mx-auto`}></div>
            <div className={`${spinnerSize} rounded-full bg-gradient-to-r from-purple-500 to-pink-500 animate-ping absolute top-0 left-1/2 -translate-x-1/2 opacity-75`}></div>
          </div>
        );
      
      case 'dots':
        return (
          <div className="flex items-center justify-center gap-2">
            <div className="w-3 h-3 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
            <div className="w-3 h-3 bg-pink-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
            <div className="w-3 h-3 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
          </div>
        );
      
      case 'bars':
        return (
          <div className="flex items-end justify-center gap-1 h-12">
            <div className="w-2 bg-gradient-to-t from-purple-500 to-pink-500 rounded-t animate-pulse" style={{ height: '40%', animationDelay: '0ms' }}></div>
            <div className="w-2 bg-gradient-to-t from-purple-500 to-pink-500 rounded-t animate-pulse" style={{ height: '60%', animationDelay: '150ms' }}></div>
            <div className="w-2 bg-gradient-to-t from-purple-500 to-pink-500 rounded-t animate-pulse" style={{ height: '80%', animationDelay: '300ms' }}></div>
            <div className="w-2 bg-gradient-to-t from-purple-500 to-pink-500 rounded-t animate-pulse" style={{ height: '100%', animationDelay: '450ms' }}></div>
            <div className="w-2 bg-gradient-to-t from-purple-500 to-pink-500 rounded-t animate-pulse" style={{ height: '80%', animationDelay: '600ms' }}></div>
            <div className="w-2 bg-gradient-to-t from-purple-500 to-pink-500 rounded-t animate-pulse" style={{ height: '60%', animationDelay: '750ms' }}></div>
            <div className="w-2 bg-gradient-to-t from-purple-500 to-pink-500 rounded-t animate-pulse" style={{ height: '40%', animationDelay: '900ms' }}></div>
          </div>
        );
      
      default:
        return (
          <div className="relative">
            <div className={`${spinnerSize} rounded-full border-4 border-white/10 mx-auto`}></div>
            <div className={`${spinnerSize} rounded-full border-4 border-transparent border-t-purple-500 border-r-pink-500 animate-spin absolute top-0 left-1/2 -translate-x-1/2`}></div>
            <div className={`${spinnerSize} rounded-full border-4 border-transparent border-b-purple-500 border-l-pink-500 absolute top-0 left-1/2 -translate-x-1/2 opacity-50`} style={{ animation: 'spin 1.5s linear infinite reverse' }}></div>
          </div>
        );
    }
  };

  const content = (
    <div className="text-center">
      <div className="mb-6">
        {renderSpinner()}
      </div>
      
      {message && (
        <div className="mb-4">
          <p className="text-white text-lg sm:text-xl font-semibold mb-2">{message}</p>
          {showProgress && progress !== undefined && (
            <div className="w-64 mx-auto">
              <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-300 ease-out"
                  style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
                ></div>
              </div>
              <p className="text-white/60 text-sm mt-2">{progress}%</p>
            </div>
          )}
        </div>
      )}
      
      <div className="flex items-center justify-center gap-1 mt-4">
        <div className="w-1 h-1 bg-white/40 rounded-full animate-pulse" style={{ animationDelay: '0ms' }}></div>
        <div className="w-1 h-1 bg-white/40 rounded-full animate-pulse" style={{ animationDelay: '200ms' }}></div>
        <div className="w-1 h-1 bg-white/40 rounded-full animate-pulse" style={{ animationDelay: '400ms' }}></div>
      </div>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-screen flex items-center justify-center py-12 sm:py-16 lg:py-20 relative z-10">
        <div className="glass rounded-2xl p-8 sm:p-12 border border-white/20 backdrop-blur-xl">
          {content}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center py-8">
      <div className="glass rounded-xl p-6 border border-white/20 backdrop-blur-xl">
        {content}
      </div>
    </div>
  );
};

/**
 * Skeleton Loader for content placeholders
 */
export const SkeletonLoader: React.FC<{
  className?: string;
  count?: number;
  height?: string;
}> = ({ className = '', count = 1, height = 'h-4' }) => {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={`${height} bg-white/10 rounded-lg animate-pulse ${className}`}
          style={{ animationDelay: `${i * 100}ms` }}
        ></div>
      ))}
    </>
  );
};

/**
 * Card Skeleton Loader
 */
export const CardSkeleton: React.FC<{ count?: number }> = ({ count = 3 }) => {
  return (
    <div className="space-y-6">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="glass rounded-xl p-6 border border-white/20 animate-pulse"
          style={{ animationDelay: `${i * 150}ms` }}
        >
          <div className="h-6 bg-white/10 rounded-lg w-3/4 mb-4"></div>
          <div className="space-y-2 mb-4">
            <div className="h-4 bg-white/10 rounded w-full"></div>
            <div className="h-4 bg-white/10 rounded w-5/6"></div>
            <div className="h-4 bg-white/10 rounded w-4/6"></div>
          </div>
          <div className="flex gap-2 mt-4">
            <div className="h-8 bg-white/10 rounded-lg w-24"></div>
            <div className="h-8 bg-white/10 rounded-lg w-24"></div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default LoadingSpinner;

