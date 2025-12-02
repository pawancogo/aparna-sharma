/**
 * Reusable Error Display Component
 * SOLID: Single Responsibility - Only handles error display
 * DRY: Reusable across components
 */

import { errorDisplayService } from '@/src/services/errorDisplayService'

interface ErrorDisplayProps {
  error: string;
  sheetName?: string;
  title?: string;
  icon?: string;
}

export const ErrorDisplay = ({ error, sheetName, title, icon = '⚠️' }: ErrorDisplayProps) => {
  const errorInfo = errorDisplayService.getErrorInfo(error, sheetName);
  const displayTitle = title || errorInfo.title;

  return (
    <div className="min-h-screen py-20 relative z-10 flex items-center justify-center">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="glass rounded-3xl shadow-2xl p-12">
          <div className="text-6xl mb-6">{icon}</div>
          <h2 className="text-3xl font-bold text-white mb-4">{displayTitle}</h2>
          <div className="bg-white/5 rounded-lg p-4 mb-4 border border-white/10">
            <p className="text-white/90 text-sm leading-relaxed whitespace-pre-line mb-3">
              {error}
            </p>
          </div>
          <div className="space-y-2 text-sm text-white/70">
            <p className="font-semibold text-white/80">Troubleshooting:</p>
            <ul className="list-disc list-inside space-y-1 text-left max-w-md mx-auto">
              {errorInfo.troubleshooting.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
