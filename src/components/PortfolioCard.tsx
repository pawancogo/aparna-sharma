import { useRef, useState } from 'react';
import { PortfolioData } from '@/src/types';
import { portfolioCardService } from '@/src/services/portfolioCardService';

interface PortfolioCardProps {
  portfolioData: PortfolioData;
}

const PortfolioCard = ({ portfolioData }: PortfolioCardProps) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  // Extract card data using service
  const cardData = portfolioCardService.extractCardData(portfolioData);
  const { name, title, summary, profilePic, email, location, phone, linkedin, website, servicesDesc } = cardData;

  const handleDownload = async () => {
    if (!cardRef.current) return;

    setIsDownloading(true);
    try {
      // Dynamically import html2canvas to avoid SSR issues and improve bundle size
      const html2canvas = (await import('html2canvas')).default;
      const canvas = await html2canvas(cardRef.current, {
        useCORS: true,
      });

      const link = document.createElement('a');
      link.download = `${name.replace(/\s+/g, '_')}_Portfolio_Card.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (error) {
      console.error('Error generating card:', error);
      alert('Failed to download card. Please try again.');
    } finally {
      setIsDownloading(false);
    }
  };

  const initials = name
    ? name
        .split(' ')
        .map((n: string) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'P';

  return (
    <div className="flex flex-col items-center gap-4 md:gap-6 w-full px-2 md:px-4">
      {/* Card Preview */}
      <div
        ref={cardRef}
        className="w-full max-w-[600px] h-[240px] md:h-[300px] lg:h-[400px] bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 rounded-2xl md:rounded-3xl shadow-2xl overflow-hidden relative border border-white/10"
        style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}
      >
        {/* Background Pattern - Enhanced for mobile */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-48 h-48 md:w-64 md:h-64 bg-purple-500 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 md:w-64 md:h-64 bg-pink-500 rounded-full blur-3xl"></div>
        </div>

        {/* Content */}
        <div className="relative z-10 h-full flex flex-col p-3 md:p-5 lg:p-8">
          {/* Header Section - Enhanced for mobile */}
          <div className="flex items-start gap-2.5 md:gap-4 lg:gap-6 mb-1.5 md:mb-2 lg:mb-3 flex-shrink-0">
            {/* Profile Picture - Enhanced sizing */}
            {profilePic && profilePic.trim() ? (
              <div className="w-16 h-16 md:w-20 md:h-20 lg:w-24 lg:h-24 rounded-xl md:rounded-2xl overflow-hidden shadow-xl ring-2 md:ring-4 ring-white/20 flex-shrink-0">
                <img
                  src={profilePic}
                  alt={name}
                  className="w-full h-full object-cover"
                  crossOrigin="anonymous"
                />
              </div>
            ) : (
              <div className="w-16 h-16 md:w-20 md:h-20 lg:w-24 lg:h-24 rounded-xl md:rounded-2xl bg-gradient-to-br from-purple-400 via-pink-400 to-purple-500 flex items-center justify-center text-white font-bold text-xl md:text-2xl lg:text-3xl shadow-xl ring-2 md:ring-4 ring-white/20 flex-shrink-0">
                {initials}
              </div>
            )}

            {/* Name and Title - Better spacing */}
            <div className="flex-1 pt-0.5 md:pt-2 min-w-0">
              <h1 className="text-xl md:text-2xl lg:text-3xl xl:text-4xl font-bold text-white mb-0.5 md:mb-1.5 lg:mb-2 break-words leading-tight">{name}</h1>
              {title && (
                <p className="text-sm md:text-sm lg:text-lg xl:text-xl text-purple-200 font-medium break-words leading-tight">{title}</p>
              )}
            </div>
          </div>

          {/* Summary - Better mobile spacing */}
          {summary && (
            <div className="mb-1 md:mb-1.5 lg:mb-2 flex-shrink-0">
              <p className="text-white/80 text-[10px] sm:text-[11px] md:text-xs lg:text-sm leading-tight line-clamp-3 break-words overflow-hidden text-ellipsis">
                {summary}
              </p>
            </div>
          )}

          {/* Services Description - Better mobile spacing */}
          {servicesDesc && (
            <div className="mb-1 md:mb-1.5 lg:mb-2 flex-shrink-0">
              <p className="text-white/70 text-[10px] md:text-xs leading-tight line-clamp-2 break-words overflow-hidden text-ellipsis">
                <span className="text-purple-200 font-medium">Services</span> - {servicesDesc}
              </p>
            </div>
          )}

          {/* Contact Information - Enhanced grid for mobile */}
          <div className="mt-auto space-y-1 md:space-y-1 lg:space-y-1.5 flex-shrink-0">
            <div className="grid grid-cols-2 gap-1 md:gap-1.5 lg:gap-2">
              {/* Email from About or Contact */}
              {email && (
                <div className="flex items-center gap-1 md:gap-1.5 lg:gap-2 text-white/90 min-w-0 bg-white/5 rounded-lg px-1.5 md:px-2 py-0.5 md:py-1 lg:py-1.5">
                  <svg className="w-3 h-3 md:w-3.5 md:h-3.5 lg:w-4 lg:h-4 text-purple-300 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <span className="text-[10px] md:text-[10px] lg:text-xs truncate break-all leading-tight">{email}</span>
                </div>
              )}

              {/* Phone from Contact */}
              {phone && (
                <div className="flex items-center gap-1 md:gap-1.5 lg:gap-2 text-white/90 min-w-0 bg-white/5 rounded-lg px-1.5 md:px-2 py-0.5 md:py-1 lg:py-1.5">
                  <svg className="w-3 h-3 md:w-3.5 md:h-3.5 lg:w-4 lg:h-4 text-purple-300 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  <span className="text-[10px] md:text-[10px] lg:text-xs break-words leading-tight">{phone}</span>
                </div>
              )}

              {/* Current Location Only */}
              {location && (
                <div className="flex items-center gap-1 md:gap-1.5 lg:gap-2 text-white/90 min-w-0 bg-white/5 rounded-lg px-1.5 md:px-2 py-0.5 md:py-1 lg:py-1.5">
                  <svg className="w-3 h-3 md:w-3.5 md:h-3.5 lg:w-4 lg:h-4 text-purple-300 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span className="text-[10px] md:text-[10px] lg:text-xs truncate break-words leading-tight">{location}</span>
                </div>
              )}

              {/* Website */}
              {website && (
                <div className="flex items-center gap-1 md:gap-1.5 lg:gap-2 text-white/90 min-w-0 bg-white/5 rounded-lg px-1.5 md:px-2 py-0.5 md:py-1 lg:py-1.5">
                  <svg className="w-3 h-3 md:w-3.5 md:h-3.5 lg:w-4 lg:h-4 text-purple-300 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                  </svg>
                  <span className="text-[10px] md:text-[10px] lg:text-xs truncate break-all leading-tight">{website}</span>
                </div>
              )}
            </div>

            {/* Social Links - Enhanced for mobile */}
            {linkedin && (
              <div className="flex items-center gap-1 md:gap-1.5 lg:gap-2 pt-0.5 md:pt-1 lg:pt-1.5 border-t border-white/10 bg-white/5 rounded-lg px-1.5 md:px-2 py-0.5 md:py-1 lg:py-1.5 w-full flex-shrink-0">
                <div className="flex items-center gap-1 md:gap-1.5 text-white/90 w-full min-w-0">
                  <svg className="w-3 h-3 md:w-3.5 md:h-3.5 lg:w-4 lg:h-4 text-purple-300 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                  </svg>
                  <span className="text-[10px] md:text-[10px] lg:text-xs break-all leading-tight flex-1 min-w-0" style={{ wordBreak: 'break-all', overflowWrap: 'anywhere' }}>{linkedin}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Download Button - Enhanced for mobile */}
      <button
        onClick={handleDownload}
        disabled={isDownloading}
        className="w-full md:w-auto px-5 md:px-6 py-2.5 md:py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm md:text-base active:scale-95"
      >
        {isDownloading ? (
          <>
            <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>Generating...</span>
          </>
        ) : (
          <>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            <span>Download Card</span>
          </>
        )}
      </button>
    </div>
  );
};

export default PortfolioCard;
