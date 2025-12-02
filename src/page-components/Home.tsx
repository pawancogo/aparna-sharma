'use client'

/**
 * Home Page Component
 * SOLID: Single Responsibility - Only handles UI rendering
 * Clean Architecture: Presentation layer - delegates business logic to services
 */

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { PortfolioData } from '@/src/types'
import { findAboutSheetKey } from '@/src/utils/sheetUtils'
import { getGreetingMessage } from '@/src/utils/greetingUtils'
import { getAboutData, safeArray } from '@/src/utils/dataFallbacks'
import { sectionService } from '@/src/services/sectionService'
import PortfolioCardModal from '@/src/components/PortfolioCardModal'

interface HomeProps {
  data: PortfolioData;
}

const Home = ({ data }: HomeProps) => {
  const [isCardModalOpen, setIsCardModalOpen] = useState(false)
  
  const aboutSheetKey = findAboutSheetKey(data);
  const aboutData = safeArray((data as any)[aboutSheetKey]);
  const personalInfo = aboutData?.[0] || {};
  const aboutInfo = getAboutData(personalInfo);
  const name = aboutInfo.name;
  const title = aboutInfo.title;
  const summary = aboutInfo.summary;
  const greeting = getGreetingMessage(personalInfo, name);

  // Build sections using service
  const sections = useMemo(() => {
    return sectionService.buildSections(data);
  }, [data]);

  return (
    <div className="relative z-10 pb-8 overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 xl:py-32">
        <div className="text-center mb-12 sm:mb-16 animate-fade-in">
          <div className="inline-block mb-6 sm:mb-8">
            <div className="relative w-24 h-24 sm:w-32 sm:h-32 mx-auto">
              {/* Animated gradient orb with enhanced pulse */}
              <div className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 opacity-20 animate-pulse-glow"></div>
              
              {/* Rotating gradient ring with slower, smoother rotation */}
              <div className="absolute inset-0 rounded-full border-4 border-transparent bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-border animate-spin-slow" style={{ animationDuration: '12s' }}>
                <div className="absolute inset-[2px] rounded-full bg-gradient-to-br from-purple-900/50 to-transparent"></div>
              </div>
              
              {/* Enhanced floating circles with orbit animation */}
              <div className="absolute top-2 left-2 w-4 h-4 bg-purple-400 rounded-full opacity-70 animate-float-orbit" style={{ animationDelay: '0s', animationDuration: '4s' }}></div>
              <div className="absolute top-8 right-4 w-3 h-3 bg-pink-400 rounded-full opacity-70 animate-float-orbit" style={{ animationDelay: '1s', animationDuration: '5s' }}></div>
              <div className="absolute bottom-4 left-6 w-3.5 h-3.5 bg-blue-400 rounded-full opacity-70 animate-float-orbit" style={{ animationDelay: '2s', animationDuration: '4.5s' }}></div>
              <div className="absolute bottom-2 right-2 w-4 h-4 bg-purple-300 rounded-full opacity-70 animate-float-orbit" style={{ animationDelay: '1.5s', animationDuration: '5.5s' }}></div>
              
              {/* Pulsing outer ring */}
              <div className="absolute inset-[-8px] rounded-full border-2 border-purple-400/30 animate-pulse-ring" style={{ animationDuration: '3s' }}></div>
              
              {/* Center icon */}
              <div className="absolute inset-0 flex items-center justify-center z-10">
                <div className="emoji-wrapper cursor-pointer z-20">
                  <div className="text-4xl sm:text-5xl animate-wave">👋</div>
                </div>
              </div>
            </div>
          </div>
          <div className="space-y-4 sm:space-y-6 lg:space-y-8 animate-slide-up px-2">
            <div>
              <p className="text-base sm:text-xl lg:text-2xl text-white/70 font-light mb-2 sm:mb-4" suppressHydrationWarning>{greeting}</p>
              <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-extrabold text-white mb-4 sm:mb-6 tracking-tight break-words">
                <span className="bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent">
                  {name}
                </span>
              </h1>
            </div>
            
            {title && (
              <div className="flex items-center justify-center px-2">
                <p className="text-base sm:text-xl lg:text-2xl text-white/80 font-medium break-words">
                  {title}
                </p>
              </div>
            )}
          </div>
          {summary && (
            <p className="text-sm sm:text-base lg:text-lg xl:text-xl text-white/80 max-w-3xl mx-auto leading-relaxed whitespace-pre-line px-4 mt-4 sm:mt-6">
              {summary}
            </p>
          )}
        </div>

        {/* Portfolio Card Section */}
        <div className="mt-12 sm:mt-16 lg:mt-20 mb-12 sm:mb-16">
          <div className="flex justify-center px-4">
            <button
              onClick={() => setIsCardModalOpen(true)}
              className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 flex items-center justify-center gap-2 sm:gap-3 text-sm sm:text-base"
            >
              <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              <span>Open Portfolio Card</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mt-12 sm:mt-16 px-2 sm:px-0">
          {sections.map((section, index) => (
            <Link
              key={section.path}
              href={section.path}
              className="group relative overflow-hidden rounded-2xl bg-white/10 backdrop-blur-lg border border-white/20 p-4 sm:p-6 card-hover"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${section.gradient} opacity-0 group-hover:opacity-20 transition-opacity duration-300`} />
              <div className="relative z-10 flex items-center gap-3 sm:gap-4">
                <div className="flex-shrink-0 w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center">
                  <div className="text-3xl sm:text-4xl lg:text-5xl transform group-hover:scale-110 transition-transform duration-300">
                  {section.icon}
                  </div>
                </div>
                <div className="flex-1 min-w-0 flex flex-col">
                  <h2 className="text-base sm:text-lg lg:text-xl font-bold text-white mb-1 group-hover:text-white transition-colors break-words">
                  {section.title}
                </h2>
                  <p className="text-white/70 group-hover:text-white/90 transition-colors text-xs sm:text-sm line-clamp-2 mb-2 flex-1">
                  {section.description}
                </p>
                  <div className="flex items-center justify-end text-white/60 group-hover:text-white transition-colors">
                    <span className="text-xs font-medium">Explore</span>
                    <svg className="w-3 h-3 sm:w-4 sm:h-4 ml-2 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Portfolio Card Modal */}
      <PortfolioCardModal 
        portfolioData={data}
        isOpen={isCardModalOpen}
        onClose={() => setIsCardModalOpen(false)}
      />
    </div>
  );
};

export default Home;
