/**
 * Project Header Component
 * SOLID: Single Responsibility - Displays project header (image/icon, title, badges)
 */

import React from 'react';
import { ProjectImage } from './ProjectImage';
import { ProjectBadge } from './ProjectBadge';
import { formatExperienceDate } from '@/src/utils/textUtils';

interface ProjectHeaderProps {
  projectData: {
    name: string;
    image?: string;
    company?: string;
    date?: string;
    status?: string;
  };
  displayIcon: string | React.ReactNode;
  gradientColor: string;
  hasValidImage: boolean;
  imageFailed: boolean;
  onImageError: () => void;
}

const formatProjectDate = (value?: string) => {
  if (!value) return '';
  const trimmed = value.trim();
  if (!trimmed) return '';

  const rangeSeparators = [' - ', ' – ', ' — ', ' to '];
  for (const separator of rangeSeparators) {
    if (trimmed.includes(separator)) {
      const [start, end] = trimmed.split(separator).map(part => part.trim());
      if (start && end) {
        return `${formatExperienceDate(start)} - ${formatExperienceDate(end)}`;
      }
    }
  }

  return formatExperienceDate(trimmed);
};

export const ProjectHeader: React.FC<ProjectHeaderProps> = ({
  projectData,
  displayIcon,
  gradientColor,
  hasValidImage,
  imageFailed,
  onImageError,
}) => {
  const formattedDate = formatProjectDate(projectData.date);

  return (
    <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-6 mb-4 sm:mb-6">
      {/* Icon or Image */}
      {hasValidImage && !imageFailed ? (
        <div className="flex-shrink-0 w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 rounded-xl overflow-hidden border border-white/20 group-hover:border-white/40 transition-colors shadow-lg relative">
          <ProjectImage
            imageUrl={projectData.image!}
            projectName={projectData.name}
            gradientColor={gradientColor}
            onImageError={onImageError}
          />
        </div>
      ) : (
        <div
          className={`flex-shrink-0 w-16 h-16 sm:w-20 sm:w-20 md:w-24 md:h-24 rounded-xl bg-gradient-to-br ${gradientColor} flex items-center justify-center text-3xl sm:text-4xl md:text-5xl shadow-lg ring-2 ring-white/20 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500`}
        >
          {typeof displayIcon === 'string' ? <span>{displayIcon}</span> : displayIcon}
        </div>
      )}

      {/* Title and Basic Info */}
      <div className="flex-1 min-w-0 overflow-hidden">
        <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-2 sm:mb-3 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-purple-300 group-hover:to-pink-300 transition-all duration-500 break-words overflow-wrap-anywhere">
          {projectData.name}
        </h2>

        {/* Company, Date, Status badges */}
        {(projectData.company || formattedDate || projectData.status) && (
          <div className="flex flex-wrap gap-2 sm:gap-3 mb-3 sm:mb-4">
            {projectData.company && <ProjectBadge icon="🏢" label={projectData.company} />}
            {formattedDate && <ProjectBadge icon="📅" label={formattedDate} />}
            {projectData.status && <ProjectBadge label={projectData.status} />}
          </div>
        )}
      </div>
    </div>
  );
};

