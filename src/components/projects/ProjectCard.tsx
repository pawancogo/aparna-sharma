/**
 * Project Card Component
 */

import { useState } from 'react'
import { Project } from '@/src/types'
import { getProjectIcon } from '@/src/utils/iconUtils'
import { getProjectData } from '@/src/utils/dataFallbacks'
import { imageValidationService } from '@/src/services/imageValidationService'
import { projectDataService } from '@/src/services/projectDataService'
import { ProjectHeader } from './ProjectHeader';
import { ProjectTechStack } from './ProjectTechStack';
import { ProjectDescription } from './ProjectDescription';
import { ProjectActions } from './ProjectActions';

interface ProjectCardProps {
  project: Project;
  gradientColor: string;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project, gradientColor }) => {
  const projectData = getProjectData(project);
  const description = projectData.description || '';
  const imageUrl = projectData.image?.trim() || '';
  const hasValidImage = imageValidationService.isValidImageUrl(imageUrl);
  const [imageFailed, setImageFailed] = useState(false);

  // Get project icon
  const projectIcon = project.icon || project.Icon || '';
  const displayIcon =
    projectIcon && projectIcon.trim()
      ? projectIcon
      : getProjectIcon(projectData.name, projectData.technologies);

  return (
    <div className="group glass rounded-2xl p-4 sm:p-6 lg:p-8 border border-white/20 hover:border-white/50 transition-all duration-500 relative overflow-hidden shadow-xl hover:shadow-2xl">
      {/* Animated background gradient effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-pink-500/10 to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

      {/* Subtle shine effect on hover */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>

      <div className="relative z-10 flex flex-col">
        <ProjectHeader
          projectData={projectData}
          displayIcon={displayIcon}
          gradientColor={gradientColor}
          hasValidImage={hasValidImage}
          imageFailed={imageFailed}
          onImageError={() => setImageFailed(true)}
        />

        <ProjectTechStack technologies={projectData.technologies} />

        <ProjectDescription description={description} />

        <ProjectActions
          link={projectData.link}
          github={projectData.github}
          gradientColor={gradientColor}
        />
      </div>
    </div>
  );
};

