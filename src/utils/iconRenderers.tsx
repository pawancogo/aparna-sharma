import { GitHubIcon, LinkedInIcon, GmailIcon } from './iconUtils';
import { ContactItem } from './dataTransformers';

/**
 * Get icon component for specific fields
 * DRY: Shared icon rendering logic
 */
export function getIconComponent(label: string) {
  const labelLower = label.toLowerCase();
  if (labelLower === 'email' || labelLower.includes('mail')) return <GmailIcon className="w-6 h-6" />;
  if (labelLower === 'github' || labelLower.includes('github')) return <GitHubIcon className="w-6 h-6" />;
  if (labelLower === 'linkedin' || labelLower.includes('linkedin')) return <LinkedInIcon className="w-6 h-6" />;
  return null;
}

/**
 * Get default emoji icon based on label
 */
export function getDefaultIcon(label: string): string {
  const labelLower = label.toLowerCase();
  if (labelLower === 'email' || labelLower.includes('mail')) return '📧';
  if (labelLower === 'phone' || labelLower.includes('phone') || labelLower.includes('mobile')) return '📱';
  if (labelLower === 'location' || labelLower.includes('location') || labelLower.includes('address')) return '📍';
  if (labelLower === 'github' || labelLower.includes('github')) return '💻';
  if (labelLower === 'linkedin' || labelLower.includes('linkedin')) return '💼';
  if (labelLower === 'portfolio' || labelLower.includes('portfolio') || labelLower.includes('website')) return '🌐';
  return '📄';
}

/**
 * Render icon for contact item with priority: sheet icon > component icon > default emoji
 */
export function renderContactIcon(item: ContactItem) {
  // Priority 1: Use icon from sheet if available
  if (item.icon && item.icon.trim()) {
    return <span className="text-2xl">{item.icon}</span>;
  }
  
  // Priority 2: Use icon component for specific fields
  const iconComponent = getIconComponent(item.label);
  if (iconComponent) {
    return iconComponent;
  }
  
  // Priority 3: Use default emoji based on label
  return <span className="text-2xl">{getDefaultIcon(item.label)}</span>;
}


