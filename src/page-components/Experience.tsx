'use client'

import { useState } from 'react'
import { Experience as ExperienceType } from '@/src/types';
import { filterActiveRows } from '@/src/utils/filterUtils';
import { getExperienceData, safeArray } from '@/src/utils/dataFallbacks';
import { fieldFormattingService } from '@/src/services/fieldFormattingService';
import { formatExperienceDate } from '@/src/utils/textUtils';
import { EmptyState } from '@/src/components/ui/EmptyState';

interface ExperienceProps {
  data: ExperienceType[];
}

const Experience = ({ data }: ExperienceProps) => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  
  // Filter to show only active rows with fallback
  const activeData = filterActiveRows(safeArray<Record<string, any>>(data));

  if (!activeData || activeData.length === 0) {
    return (
      <EmptyState
        icon="💼"
        message="No experience data available."
        subMessage="Work experience will appear here once added to your sheet."
      />
    );
  }

  // Use field formatting service for title case

  return (
    <div className="min-h-screen py-12 sm:py-16 lg:py-20 relative z-10 overflow-x-hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 sm:mb-16">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4 break-words px-2">Experience</h1>
          <div className="w-24 h-1 bg-gradient-to-r from-purple-400 to-pink-400 mx-auto rounded-full"></div>
        </div>
        
        <div className="space-y-6 sm:space-y-8">
          {activeData.map((exp, index) => {
            const isExpanded = expandedIndex === index;
            const expData = getExperienceData(exp);
            const description = expData.description;
            const hasLongDescription = description.length > 200;
            const displayDescription = hasLongDescription && !isExpanded 
              ? description.substring(0, 200) + '...'
              : description;
            
            // Reverse index: first company (most recent) shows highest number
            const reversedIndex = activeData.length - index;
            
            // Number badge gradients
            const badgeGradients = [
              'from-blue-500 via-cyan-500 to-blue-600',
              'from-purple-500 via-pink-500 to-purple-600',
              'from-green-500 via-emerald-500 to-green-600',
              'from-orange-500 via-red-500 to-orange-600',
              'from-yellow-500 via-orange-500 to-yellow-600',
            ];
            const badgeGradient = badgeGradients[index % badgeGradients.length];

            return (
              <div key={index} className="group glass rounded-2xl p-4 sm:p-6 lg:p-8 border border-white/20 hover:border-white/50 transition-all duration-500 relative overflow-hidden shadow-xl hover:shadow-2xl">
                {/* Animated background gradient effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-pink-500/10 to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                
                {/* Subtle shine effect on hover */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                
                <div className="relative z-10 flex items-start gap-3 sm:gap-4 md:gap-6">
                  {/* Number badge with animated gradient */}
                  <div className={`flex-shrink-0 w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-full bg-gradient-to-br ${badgeGradient} border-2 border-white/40 flex items-center justify-center text-white font-bold text-lg sm:text-xl shadow-xl group-hover:scale-110 group-hover:rotate-6 group-hover:shadow-2xl transition-all duration-500 relative overflow-hidden`}>
                    <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    <span className="relative z-10">{reversedIndex}</span>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="mb-4 sm:mb-5">
                      <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-2 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-purple-300 group-hover:to-pink-300 transition-all duration-500 break-words">
                        {fieldFormattingService.toTitleCase(expData.role)}
                      </h2>
                      <h3 className="text-lg sm:text-xl lg:text-2xl text-white/90 font-semibold mb-3 sm:mb-5 group-hover:text-white transition-colors duration-300 break-words">
                        {fieldFormattingService.toTitleCase(expData.company)}
                      </h3>
                      
                      <div className="flex flex-wrap gap-2 sm:gap-3">
                        {expData.location && (
                          <div className="flex items-center gap-1.5 sm:gap-2 bg-white/10 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg border border-white/20 group-hover:bg-white/20 group-hover:border-white/30 group-hover:shadow-lg transition-all duration-300 backdrop-blur-sm">
                            <span className="text-white/70 group-hover:text-white transition-colors text-sm sm:text-base">📍</span>
                            <span className="font-medium text-white/90 group-hover:text-white transition-colors text-xs sm:text-sm break-words">{fieldFormattingService.toTitleCase(expData.location)}</span>
                          </div>
                        )}
                        {expData.endDate && (
                          <div className="flex items-center gap-1.5 sm:gap-2 bg-white/10 px-3 sm:px-4 py-1.5 sm:px-4 py-1.5 sm:py-2 rounded-lg border border-white/20 group-hover:bg-white/20 group-hover:border-white/30 group-hover:shadow-lg transition-all duration-300 backdrop-blur-sm">
                            <span className="text-white/70 group-hover:text-white transition-colors text-sm sm:text-base">⏱️</span>
                            <span className="font-medium text-white/90 group-hover:text-white transition-colors text-xs sm:text-sm break-words">
                              {expData.startDate 
                                ? `${formatExperienceDate(expData.startDate)} - ${formatExperienceDate(expData.endDate)}`
                                : formatExperienceDate(expData.endDate)}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {description && (
                      <div className="mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-white/10 group-hover:border-white/30 transition-colors duration-300">
                        <div className="text-white/90 leading-relaxed whitespace-pre-line text-sm sm:text-base group-hover:text-white transition-colors duration-300">
                          {displayDescription.split('\n').map((line, lineIndex) => (
                            <p key={lineIndex} className="mb-2 sm:mb-3 last:mb-0 break-words">
                              {line}
                            </p>
                          ))}
                        </div>
                        
                        {hasLongDescription && (
                          <button
                            onClick={() => setExpandedIndex(isExpanded ? null : index)}
                            className="mt-4 sm:mt-5 text-white/90 hover:text-white text-xs sm:text-sm font-semibold px-4 sm:px-5 py-2 sm:py-2.5 rounded-lg bg-gradient-to-r from-purple-500/20 to-pink-500/20 hover:from-purple-500/30 hover:to-pink-500/30 border border-white/30 hover:border-white/50 shadow-md hover:shadow-lg transition-all duration-300 backdrop-blur-sm"
                          >
                            {isExpanded ? 'Show Less' : 'Read More'}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Experience;
