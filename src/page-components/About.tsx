'use client'

import Image from 'next/image'
import { PersonalInfo, Contact } from '@/src/types'
import { transformContacts } from '@/src/utils/dataTransformers'
import { ChevronRightIcon } from '@/src/utils/uiHelpers'
import { renderContactIcon } from '@/src/utils/iconRenderers'
import { getAboutData, safeArray } from '@/src/utils/dataFallbacks'

interface AboutProps {
  data: PersonalInfo[];
  contacts?: Contact[];
}

const About = ({ data, contacts }: AboutProps) => {
  if (!data || data.length === 0) {
    return (
      <div className="min-h-screen py-20 relative z-10 flex items-center justify-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="glass rounded-3xl shadow-2xl p-8 text-center">
            <p className="text-white text-xl">No personal information available.</p>
          </div>
        </div>
      </div>
    );
  }

  const info = data[0] || {};
  const aboutData = getAboutData(info);
  const contactItems = transformContacts(safeArray(contacts));

  // Use fallback data
  const name = aboutData.name;
  const title = aboutData.title;
  const currentLocation = aboutData.currentLocation;
  const permanentLocation = aboutData.permanentLocation;
  const experience = aboutData.experience;
  const summary = aboutData.summary;
  const profilePic = aboutData.profilePic;
  
  // Fallback to old Location field if new ones don't exist
  const location = info.Location || info.location || '';

  return (
    <div className="min-h-screen py-12 sm:py-16 lg:py-20 relative z-10 overflow-x-hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8 sm:mb-12">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-white mb-4 break-words px-2">About Me</h1>
          <div className="w-24 h-1 bg-gradient-to-r from-purple-400 to-pink-400 mx-auto rounded-full"></div>
        </div>
        
        <div className="glass rounded-3xl shadow-2xl p-4 sm:p-6 lg:p-8 xl:p-12 space-y-6 sm:space-y-8">
          {name && (
            <div className="flex flex-col md:flex-row items-center md:items-center gap-6 sm:gap-8 mb-6 sm:mb-8">
              {/* Left side: Name and Title */}
              <div className="flex-1 text-center md:text-left w-full md:w-auto">
                <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-3 sm:mb-4 break-words">{name}</h2>
                {title && (
                  <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-white/90 font-medium break-words">
                    {title}
                  </p>
                )}
              </div>
              
              {/* Right side: Profile Picture (enlarged) */}
              <div className="flex-shrink-0">
              {profilePic ? (
                  <div className="w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 lg:w-64 lg:h-64 rounded-full overflow-hidden shadow-2xl ring-4 ring-white/20 relative">
                  <Image
                    src={profilePic}
                    alt={name}
                    width={256}
                    height={256}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      const parent = target.parentElement;
                      if (parent) {
                          parent.innerHTML = `<div class="w-full h-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-white font-bold">${name.charAt(0)}</div>`;
                      }
                    }}
                    unoptimized={profilePic.startsWith('http')}
                  />
                </div>
              ) : (
                  <div className="w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 lg:w-64 lg:h-64 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-white font-bold shadow-2xl">
                  {name.charAt(0)}
                </div>
              )}
              </div>
            </div>
          )}
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {currentLocation && (
              <div className="bg-white/5 rounded-xl p-4 sm:p-6 border border-white/10">
                <div className="flex items-center mb-2 sm:mb-3">
                  <span className="text-xl sm:text-2xl mr-2 sm:mr-3">📍</span>
                  <h3 className="text-base sm:text-lg font-semibold text-white">Current Location</h3>
                </div>
                <p className="text-white/80 text-sm sm:text-base break-words">{currentLocation}</p>
              </div>
            )}
            
            {permanentLocation && (
              <div className="bg-white/5 rounded-xl p-4 sm:p-6 border border-white/10">
                <div className="flex items-center mb-2 sm:mb-3">
                  <span className="text-xl sm:text-2xl mr-2 sm:mr-3">🏠</span>
                  <h3 className="text-base sm:text-lg font-semibold text-white">Permanent Location</h3>
                </div>
                <p className="text-white/80 text-sm sm:text-base break-words">{permanentLocation}</p>
              </div>
            )}
            
            {/* Fallback to old Location field if new ones don't exist */}
            {!currentLocation && !permanentLocation && location && (
              <div className="bg-white/5 rounded-xl p-4 sm:p-6 border border-white/10">
                <div className="flex items-center mb-2 sm:mb-3">
                  <span className="text-xl sm:text-2xl mr-2 sm:mr-3">📍</span>
                  <h3 className="text-base sm:text-lg font-semibold text-white">Location</h3>
                </div>
                <p className="text-white/80 text-sm sm:text-base break-words">{location}</p>
              </div>
            )}
            
            {experience && (
              <div className="bg-white/5 rounded-xl p-4 sm:p-6 border border-white/10">
                <div className="flex items-center mb-2 sm:mb-3">
                  <span className="text-xl sm:text-2xl mr-2 sm:mr-3">⏳</span>
                  <h3 className="text-base sm:text-lg font-semibold text-white">Experience</h3>
                </div>
                <p className="text-white/80 text-sm sm:text-base break-words">{experience}</p>
              </div>
            )}
          </div>
          
          {summary && (
            <div className="bg-white/5 rounded-xl p-4 sm:p-6 lg:p-8 border border-white/10 mt-6 sm:mt-8">
              <div className="flex items-center mb-3 sm:mb-4">
                <span className="text-xl sm:text-2xl mr-2 sm:mr-3">📝</span>
                <h3 className="text-lg sm:text-xl font-semibold text-white">Summary</h3>
              </div>
              <p className="text-white/80 leading-relaxed whitespace-pre-line text-sm sm:text-base lg:text-lg break-words">
                {summary}
              </p>
            </div>
          )}

          {/* Contact Information Section - Get In Touch */}
          {contactItems.length > 0 && (
            <div className="bg-white/5 rounded-xl p-4 sm:p-6 lg:p-8 border border-white/10 mt-6 sm:mt-8">
              <div className="flex items-center mb-4 sm:mb-6">
                <span className="text-xl sm:text-2xl mr-2 sm:mr-3">📬</span>
                <h3 className="text-lg sm:text-xl font-semibold text-white">Get In Touch</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                {contactItems.map((item, index) => (
                  item.link ? (
                  <a
                      key={index}
                      href={item.link}
                      target={item.link.startsWith('http') ? '_blank' : '_self'}
                      rel={item.link.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors group"
                  >
                    <div className="text-white flex-shrink-0">
                        {renderContactIcon(item)}
                    </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs sm:text-sm text-white/60">{item.label}</p>
                        <p className="text-white font-medium text-sm sm:text-base truncate break-all">{item.value}</p>
                    </div>
                    <ChevronRightIcon className="w-4 h-4 sm:w-5 sm:h-5 text-white/40 group-hover:text-white transition-colors flex-shrink-0" />
                  </a>
                  ) : (
                    <div key={index} className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 bg-white/5 rounded-lg">
                      <div className="flex-shrink-0">{renderContactIcon(item)}</div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs sm:text-sm text-white/60">{item.label}</p>
                        <p className="text-white font-medium text-sm sm:text-base break-words">{item.value}</p>
                    </div>
                    </div>
                  )
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default About;
