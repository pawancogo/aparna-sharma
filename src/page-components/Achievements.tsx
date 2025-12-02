import { Achievement } from '@/src/types';
import { getAchievementIcon } from '@/src/utils/iconUtils';
import { filterActiveRows } from '@/src/utils/filterUtils';
import { getAchievementData, safeArray } from '@/src/utils/dataFallbacks';
import { EmptyState } from '@/src/components/ui/EmptyState';

interface AchievementsProps {
  data: Achievement[];
}

const Achievements = ({ data }: AchievementsProps) => {
  // Filter to show only active rows with fallback
  const activeData = filterActiveRows(safeArray<Achievement>(data));
  
  if (!activeData || activeData.length === 0) {
    return (
      <EmptyState
        icon="🏆"
        message="No achievements data available."
        subMessage="Achievements will appear here once added to your sheet."
      />
    );
  }

  const gradientColors = [
    'from-yellow-400 to-orange-500',
    'from-purple-400 to-pink-500',
    'from-blue-400 to-cyan-500',
    'from-green-400 to-emerald-500',
  ];

  return (
    <div className="min-h-screen py-20 relative z-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-5xl lg:text-6xl font-extrabold text-white mb-4">Achievements</h1>
          <div className="w-24 h-1 bg-gradient-to-r from-purple-400 to-pink-400 mx-auto rounded-full"></div>
        </div>
        
        <div className="space-y-6">
          {activeData.map((achievement, index) => {
            const achievementData = getAchievementData(achievement);
            
            return (
              <div 
                key={index} 
                className="glass rounded-2xl shadow-xl p-6 sm:p-8 card-hover border border-white/20 relative overflow-hidden"
              >
                <div className={`absolute top-0 left-0 w-full h-2 bg-gradient-to-r ${gradientColors[index % gradientColors.length]}`}></div>
                
                <div className="pt-4">
                  <div className="flex items-start gap-4 sm:gap-6">
                    <div className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-gradient-to-br ${gradientColors[index % gradientColors.length]} flex items-center justify-center text-3xl sm:text-4xl flex-shrink-0 shadow-lg ring-2 ring-white/20`}>
                      {(() => {
                        const achievementIcon = achievement.icon || achievement.Icon || '';
                        if (achievementIcon && achievementIcon.trim()) {
                          return <span className="text-3xl sm:text-4xl">{achievementIcon}</span>;
                        }
                        return getAchievementIcon(achievementData.title, achievementData.description);
                      })()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white mb-3 break-words">
                        {achievementData.title}
                      </h2>
                      
                      {achievementData.description && (
                        <p className="text-white/80 leading-relaxed whitespace-pre-line text-base sm:text-lg mb-3 break-words">
                          {achievementData.description}
                        </p>
                      )}
                      
                      {/* Additional Info */}
                      <div className="flex flex-wrap gap-2 sm:gap-3 mt-4">
                        {achievementData.organization && (
                          <span className="bg-white/10 text-white/70 px-3 py-1.5 rounded-lg text-sm border border-white/20">
                            🏛️ {achievementData.organization}
                          </span>
                        )}
                        {achievementData.date && (
                          <span className="bg-white/10 text-white/70 px-3 py-1.5 rounded-lg text-sm border border-white/20">
                            📅 {achievementData.date}
                          </span>
                        )}
                        {achievementData.link && (
                          <a
                            href={achievementData.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-white/10 hover:bg-white/20 text-white/70 hover:text-white px-3 py-1.5 rounded-lg text-sm border border-white/20 transition-colors inline-flex items-center gap-1"
                          >
                            🔗 View Details
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Achievements;
