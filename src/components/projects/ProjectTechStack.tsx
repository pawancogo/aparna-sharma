/**
 * Project Tech Stack Component
 * SOLID: Single Responsibility - Displays technology tags
 */

import React from 'react';

interface ProjectTechStackProps {
  technologies: string;
}

export const ProjectTechStack: React.FC<ProjectTechStackProps> = ({ technologies }) => {
  if (!technologies) return null;

  const techList = technologies.split(',').map(tech => tech.trim()).filter(Boolean);

  return (
    <div className="mb-4 sm:mb-6">
      <div className="flex flex-wrap gap-2 sm:gap-3">
        {techList.map((tech, index) => (
          <span
            key={index}
            className="bg-white/10 text-white/70 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm border border-white/20 font-medium group-hover:bg-white/20 group-hover:border-white/30 group-hover:shadow-lg transition-all duration-300 backdrop-blur-sm break-words"
          >
            {tech}
          </span>
        ))}
      </div>
    </div>
  );
};

