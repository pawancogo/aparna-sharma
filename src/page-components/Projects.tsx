/**
 * Projects Page Component
 * SOLID: Single Responsibility - Orchestrates projects display
 * Clean Architecture: Presentation layer - delegates business logic to services
 * KISS: Simplified component focused on rendering
 * DRY: Reuses extracted components and services
 * YAGNI: Removed unnecessary debug code (kept only dev mode logging)
 */

import React from 'react';
import { Project } from '@/src/types';
import { projectDataService } from '@/src/services/projectDataService';
import { EmptyState } from '@/src/components/ui/EmptyState';
import { ProjectCard } from '@/src/components/projects/ProjectCard';

interface ProjectsProps {
  data: Project[];
}

const Projects: React.FC<ProjectsProps> = ({ data }) => {
  const activeData = projectDataService.processProjectsData(data || [])

  if (!activeData || activeData.length === 0) {
    return (
      <EmptyState
        icon="🚀"
        message="No projects data available."
        subMessage="Projects will appear here once added to your sheet."
      />
    );
  }

  return (
    <div className="min-h-screen py-12 sm:py-16 lg:py-20 relative z-10 overflow-x-hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 sm:mb-16">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-white mb-4 break-words px-2">
            Projects
          </h1>
          <div className="w-24 h-1 bg-gradient-to-r from-purple-400 to-pink-400 mx-auto rounded-full"></div>
        </div>

        <div className="space-y-6 sm:space-y-8">
          {activeData.map((project, index) => {
            const gradientColor = projectDataService.getGradientColor(index);
            return (
              <ProjectCard
                key={index}
                project={project}
                gradientColor={gradientColor}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Projects;
