import { Skill } from '@/src/types';
import { getCategoryIcon, getTechIcon } from '@/src/utils/iconUtils';
import { filterActiveRows } from '@/src/utils/filterUtils';
import { getSkillData, safeArray } from '@/src/utils/dataFallbacks';
import { dataGroupingService } from '@/src/services/dataGroupingService';
import { EmptyState } from '@/src/components/ui/EmptyState';

interface SkillsProps {
  data: Skill[];
}

const Skills = ({ data }: SkillsProps) => {
  // Filter to show only active rows with fallback
  const activeData = filterActiveRows(safeArray<Skill>(data));
  
  if (!activeData || activeData.length === 0) {
    return (
      <EmptyState
        icon="⚡"
        message="No skills data available."
        subMessage="Skills will appear here once added to your sheet."
      />
    );
  }

  // Group skills by Category using service
  const grouped = dataGroupingService.groupBy(activeData, (skill) => {
    const skillData = getSkillData(skill);
    return skillData.category;
  });

  const gradientColors = dataGroupingService.getDefaultGradients();

  if (Object.keys(grouped).length > 0) {
    return (
      <div className="min-h-screen py-12 sm:py-16 lg:py-20 relative z-10 overflow-x-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 sm:mb-12">
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-white mb-4 break-words px-2">Skills</h1>
            <div className="w-24 h-1 bg-gradient-to-r from-purple-400 to-pink-400 mx-auto rounded-full"></div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {Object.entries(grouped).map(([category, skills], index) => (
              <div 
                key={category} 
                className="group glass rounded-2xl shadow-xl p-4 sm:p-6 card-hover border border-white/20 relative overflow-hidden flex flex-col"
              >
                {/* Background gradient effect */}
                <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${dataGroupingService.getGradientColor(index, gradientColors)} opacity-10 rounded-full blur-2xl transform group-hover:scale-150 transition-transform duration-500`}></div>
                
                <div className="relative z-10 flex flex-col flex-1">
                {/* Icon */}
                <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-gradient-to-br ${dataGroupingService.getGradientColor(index, gradientColors)} flex items-center justify-center text-2xl sm:text-3xl mb-3 sm:mb-4 shadow-lg ring-2 ring-white/20 group-hover:scale-110 transition-transform duration-300`}>
                  {/* Use icon from sheet if available, otherwise use default */}
                  {(() => {
                    // Get icon from first skill in category (icons are per category row)
                    const categoryIcon = skills[0]?.icon || skills[0]?.Icon || '';
                    if (categoryIcon && categoryIcon.trim()) {
                      return <span className="text-2xl sm:text-3xl">{categoryIcon}</span>;
                    }
                    return getCategoryIcon(category);
                  })()}
                </div>
                
                {/* Title */}
                <h2 className="text-xl sm:text-2xl font-bold text-white mb-2 sm:mb-3 group-hover:text-purple-200 transition-colors break-words">{category}</h2>
                {/* Skills List */}
                <div className="flex-1">
                  {skills.map((skill, skillIndex) => {
                    const skillData = getSkillData(skill);
                    const skillText = skillData.skills.replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();
                    // Try to extract individual skills from comma-separated text
                    const skillItems = skillText.split(',').map(s => s.trim()).filter(s => s.length > 0);
                    return (
                      <div key={skillIndex} className="mb-2 sm:mb-3 last:mb-0">
                        {skillItems.length > 1 ? (
                          <div className="flex flex-wrap gap-1.5 sm:gap-2">
                            {skillItems.map((item, itemIndex) => (
                              <span 
                                key={itemIndex} 
                                className="bg-white/10 text-white/70 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-lg text-xs border border-white/20 font-medium break-words inline-flex items-center gap-1"
                              >
                                <span>{getTechIcon(item)}</span>
                                <span>{item}</span>
                              </span>
                            ))}
                          </div>
                        ) : (
                          <div className="bg-white/10 text-white/70 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-lg text-xs border border-white/20 font-medium break-words inline-flex items-center gap-1">
                            <span>{getTechIcon(skillText)}</span>
                            <span>{skillText}</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Fallback if no category grouping
  return (
    <div className="min-h-screen py-12 sm:py-16 lg:py-20 relative z-10 overflow-x-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-white mb-6 sm:mb-8 text-center break-words px-2">Skills</h1>
        <div className="glass rounded-3xl shadow-2xl p-4 sm:p-6 lg:p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {activeData.map((skill, index) => (
              <div key={index} className="bg-white/5 rounded-lg p-3 sm:p-4 border border-white/10">
                <p className="text-white/90 whitespace-pre-line text-sm sm:text-base break-words">{skill.Skills || ''}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Skills;
