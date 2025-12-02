/**
 * Project Image Component with Fallback
 * SOLID: Single Responsibility - Handles image loading and error states
 */

import React, { useState } from 'react';

interface ProjectImageProps {
  imageUrl: string;
  projectName: string;
  gradientColor: string;
  onImageError: () => void;
}

export const ProjectImage: React.FC<ProjectImageProps> = ({
  imageUrl,
  projectName,
  gradientColor,
  onImageError,
}) => {
  const [imageError, setImageError] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);

  if (imageError) {
    return null; // Return null so parent can handle icon display
  }

  return (
    <>
      {imageLoading && (
        <div
          className={`absolute inset-0 bg-gradient-to-br ${gradientColor} opacity-30 animate-pulse rounded-xl`}
        ></div>
      )}
      <img
        src={imageUrl}
        alt={projectName}
        className={`w-full h-full object-cover ${
          imageLoading ? 'opacity-0' : 'opacity-100'
        } transition-opacity duration-300`}
        onError={() => {
          setImageError(true);
          setImageLoading(false);
          onImageError();
        }}
        onLoad={() => setImageLoading(false)}
      />
    </>
  );
};

