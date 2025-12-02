/**
 * Reusable Email Link Component
 * SOLID: Single Responsibility - Only handles email link rendering
 * DRY: Reusable across components
 */

import { type ReactNode } from 'react'
import { EmailInfo } from '@/src/domain/models'

interface EmailLinkProps {
  emailInfo: EmailInfo
  className?: string
  children?: ReactNode
  underline?: boolean
}

export const EmailLink = ({
  emailInfo,
  className = '',
  children,
  underline = true,
}: EmailLinkProps) => {
  const mailtoUrl = `mailto:${emailInfo.email}?subject=${encodeURIComponent(emailInfo.subject)}`;
  
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    window.location.href = mailtoUrl;
  };

  return (
    <a
      href={mailtoUrl}
      className={`text-blue-400 hover:text-blue-300 hover:scale-105 transition-all duration-300 inline-block break-all cursor-pointer ${underline ? 'underline' : 'no-underline'} ${className}`}
      onClick={handleClick}
    >
      {children || emailInfo.email}
    </a>
  );
};
