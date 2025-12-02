'use client'

import Link from 'next/link'
import Image from 'next/image'
import { memo, useMemo, useCallback } from 'react'

interface LogoProps {
  name?: string;
  title?: string;
  profilePic?: string;
  onClick?: () => void;
  github?: string;
  linkedin?: string;
  email?: string;
  redirectTo?: string;
}

const Logo = ({ name, profilePic, onClick, email, redirectTo }: LogoProps) => {
  // OPTIMIZED: Memoize initials calculation
  const initials = useMemo(() => {
    return name 
      ? name
          .split(' ')
          .map(n => n[0])
          .join('')
          .toUpperCase()
          .slice(0, 2)
      : 'P';
  }, [name]);

  // OPTIMIZED: Memoize click handler to prevent recreation
  const handleClick = useCallback(() => {
    if (onClick) {
      onClick();
    }
  }, [onClick]);
  
  // OPTIMIZED: Memoize profile picture URL to prevent unnecessary image re-renders
  const profilePicUrl = useMemo(() => {
    return profilePic && profilePic.trim() ? profilePic.trim() : null;
  }, [profilePic]);

  return (
    <Link
      href={redirectTo || "/"}
      prefetch={false}
      onClick={handleClick}
      className="flex items-center gap-2 sm:gap-3 group min-w-0"
    >
      {profilePicUrl ? (
        <div className="w-12 h-12 rounded-xl overflow-hidden shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-105 ring-2 ring-white/20 relative flex-shrink-0">
          <Image
            src={profilePicUrl}
            alt={name || 'Profile'}
            width={48}
            height={48}
            className="w-full h-full object-cover"
            priority={false}
            loading="lazy"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
              const parent = target.parentElement;
              if (parent) {
                parent.innerHTML = `<div class="w-full h-full bg-gradient-to-br from-purple-400 via-pink-400 to-purple-500 flex items-center justify-center text-white font-bold text-lg"></div>`;
              }
            }}
            unoptimized={profilePicUrl.startsWith('http')}
          />
        </div>
      ) : (
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-400 via-pink-400 to-purple-500 flex items-center justify-center text-white font-bold text-lg shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-105 ring-2 ring-white/20 relative flex-shrink-0">
          <span>{initials}</span>
        </div>
      )}
      <div className="flex flex-col min-w-0">
        <span className="text-xl font-bold text-white group-hover:text-purple-200 transition-colors truncate">
          {name || 'Portfolio'}
        </span>
        {email && (
          <span className="hidden sm:block text-xs text-white/70 font-medium truncate">{email}</span>
        )}
      </div>
    </Link>
  );
};

// OPTIMIZED: Memoize Logo component to prevent re-renders when props haven't changed
// This prevents the profile picture from re-rendering when navigating between pages
export default memo(Logo, (prevProps, nextProps) => {
  // Custom comparison function - only re-render if relevant props changed
  return (
    prevProps.name === nextProps.name &&
    prevProps.profilePic === nextProps.profilePic &&
    prevProps.email === nextProps.email &&
    prevProps.redirectTo === nextProps.redirectTo &&
    prevProps.onClick === nextProps.onClick
  );
});
