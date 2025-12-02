import { useState } from 'react';
import PortfolioCard from './PortfolioCard';
import { PortfolioData } from '@/src/types';

interface PortfolioCardModalProps {
  portfolioData: PortfolioData;
  isOpen: boolean;
  onClose: () => void;
}

const PortfolioCardModal = ({ portfolioData, isOpen, onClose }: PortfolioCardModalProps) => {
  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-[60] flex items-start justify-center pt-20 sm:pt-24 p-2 sm:p-4 bg-black/80 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <div 
        className="relative bg-slate-900 rounded-2xl sm:rounded-3xl shadow-2xl max-w-4xl w-full max-h-[calc(100vh-6rem)] sm:max-h-[calc(100vh-7rem)] my-4 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button - Always visible at top */}
        <div className="relative flex-shrink-0 min-h-[3rem]">
          <button
            onClick={onClose}
            className="absolute top-2 right-2 sm:top-4 sm:right-4 z-[70] p-2 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white transition-colors shadow-lg"
            aria-label="Close modal"
          >
            <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Modal Content - Scrollable */}
        <div className="overflow-y-auto flex-1">
          <div className="p-4 sm:p-6 md:p-8">
          <div className="text-center mb-4 sm:mb-6 md:mb-8">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-white mb-2 break-words px-2">Professional Portfolio Card</h2>
            <p className="text-white/70 text-sm sm:text-base">Download and share your professional information</p>
          </div>
          
            <PortfolioCard portfolioData={portfolioData} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PortfolioCardModal;
