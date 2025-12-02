/**
 * Project Badge Component
 * SOLID: Single Responsibility - Displays a single badge (company, date, or status)
 * DRY: Reusable badge component
 */

import React from 'react';

interface ProjectBadgeProps {
  icon?: string;
  label: string;
}

export const ProjectBadge: React.FC<ProjectBadgeProps> = ({ icon, label }) => (
  <div className="flex items-center gap-1.5 sm:gap-2 bg-white/10 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg border border-white/20 group-hover:bg-white/20 group-hover:border-white/30 group-hover:shadow-lg transition-all duration-300 backdrop-blur-sm">
    {icon && (
      <span className="text-white/70 group-hover:text-white transition-colors text-sm sm:text-base">
        {icon}
      </span>
    )}
    <span className="font-medium text-white/90 group-hover:text-white transition-colors text-xs sm:text-sm break-words">
      {label}
    </span>
  </div>
);

