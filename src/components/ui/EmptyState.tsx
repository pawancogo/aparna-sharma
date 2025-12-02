/**
 * Reusable Empty State Component
 * SOLID: Single Responsibility - Only handles empty state display
 * DRY: Reusable across components
 */

interface EmptyStateProps {
  icon?: string;
  title?: string;
  message?: string;
  subMessage?: string;
  className?: string;
}

export const EmptyState = ({ 
  icon = '📋', 
  title, 
  message, 
  subMessage,
  className = '' 
}: EmptyStateProps) => {
  return (
    <div className={`min-h-screen py-20 relative z-10 flex items-center justify-center ${className}`}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="glass rounded-3xl shadow-2xl p-8">
          <div className="text-6xl mb-4">{icon}</div>
          {title && (
            <h2 className="text-3xl font-bold text-white mb-4">{title}</h2>
          )}
          {message && (
            <p className="text-white/80 text-lg mb-2">{message}</p>
          )}
          {subMessage && (
            <p className="text-white/60 text-sm">{subMessage}</p>
          )}
        </div>
      </div>
    </div>
  );
};
