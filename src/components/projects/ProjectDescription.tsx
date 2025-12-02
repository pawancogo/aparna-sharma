/**
 * Project Description Component with Accordion
 * SOLID: Single Responsibility - Handles description display and accordion logic
 */

import React, { useState } from 'react';

interface ProjectDescriptionProps {
  description: string;
}

const DESCRIPTION_PREVIEW_LENGTH = 150;

export const ProjectDescription: React.FC<ProjectDescriptionProps> = ({ description }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!description || !description.trim()) {
    return (
      <div className="mb-4 sm:mb-6 pt-4 sm:pt-6 border-t border-white/10 group-hover:border-white/30 transition-colors duration-300">
        <div className="bg-white/10 rounded-xl border border-white/20 backdrop-blur-sm overflow-hidden">
          <div className="px-4 sm:px-5 pb-4 sm:pb-5">
            <div className="text-white/50 text-sm italic">No description available</div>
          </div>
        </div>
      </div>
    );
  }

  const hasLongDescription = description.length > DESCRIPTION_PREVIEW_LENGTH;
  const preview = hasLongDescription
    ? description.substring(0, DESCRIPTION_PREVIEW_LENGTH).trim() + '...'
    : description;

  return (
    <div className="mb-4 sm:mb-6 pt-4 sm:pt-6 border-t border-white/10 group-hover:border-white/30 transition-colors duration-300">
      <div className="bg-white/10 rounded-xl border border-white/20 backdrop-blur-sm overflow-hidden">
        {/* Header */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full p-4 sm:p-5 flex items-center justify-between hover:bg-white/5 transition-colors duration-300 cursor-pointer"
        >
          <h3 className="text-white/80 text-xs sm:text-sm font-semibold uppercase tracking-wide">
            Description
          </h3>
          {hasLongDescription && (
            <div className="flex items-center gap-2">
              <span className="text-white/50 text-xs">
                {isExpanded ? 'Show Less' : 'Show More'}
              </span>
              <svg
                className={`w-4 h-4 text-white/60 transition-transform duration-300 ${
                  isExpanded ? 'rotate-180' : ''
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>
          )}
        </button>

        {/* Content */}
        <div
          className={`px-4 sm:px-5 pb-4 sm:pb-5 transition-all duration-300 ${
            isExpanded ? 'max-h-none' : 'max-h-32 overflow-hidden'
          }`}
        >
          <div className="text-white leading-relaxed whitespace-pre-line text-sm sm:text-base md:text-lg group-hover:text-white transition-colors duration-300">
            {isExpanded || !hasLongDescription ? (
              description.split('\n').map((line, index) => {
                const trimmedLine = line.trim()
                // Check if line starts with bullet point indicators
                const isBullet = trimmedLine.match(/^[-•*]\s/) || trimmedLine.startsWith('•') || trimmedLine.startsWith('-') || trimmedLine.startsWith('*')
                
                if (isBullet) {
                  // Remove bullet marker and render as list item
                  const content = trimmedLine.replace(/^[-•*]\s*/, '').trim()
                  return (
                    <div key={index} className="flex items-start gap-2 mb-2 sm:mb-3 last:mb-0">
                      <span className="text-white/70 mt-1">•</span>
                      <span className="flex-1 break-words">{content}</span>
                    </div>
                  )
                }
                
                // Regular paragraph
                return (
                  <p key={index} className="mb-2 sm:mb-3 last:mb-0 break-words">
                    {trimmedLine || '\u00A0'}
                  </p>
                )
              })
            ) : (
              <p className="break-words">{preview}</p>
            )}
          </div>
          {hasLongDescription && !isExpanded && (
            <div className="mt-2 pt-2 border-t border-white/10">
              <span className="text-white/50 text-xs italic">
                Click "Show More" to see full description
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

