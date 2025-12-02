import { Service } from '@/src/types';
import { filterActiveRows } from '@/src/utils/filterUtils';
import { getServiceData, safeArray } from '@/src/utils/dataFallbacks';
import { EmptyState } from '@/src/components/ui/EmptyState';

interface ServicesProps {
  data: Service[];
}

const Services = ({ data }: ServicesProps) => {
  // Filter to show only active rows with fallback
  const activeData = filterActiveRows(safeArray<Service>(data));
  
  if (!activeData || activeData.length === 0) {
    return (
      <EmptyState
        icon="🎯"
        message="No services data available."
        subMessage="Services will appear here once added to your sheet."
      />
    );
  }

  const gradientColors = [
    'from-blue-500 to-cyan-500',
    'from-purple-500 to-pink-500',
    'from-green-500 to-emerald-500',
    'from-orange-500 to-red-500',
    'from-yellow-500 to-orange-500',
    'from-indigo-500 to-purple-500',
  ];

  // Get service icon based on title
  const getServiceIcon = (title: string): string => {
    if (!title) return '💼';
    const t = title.toLowerCase();
    if (t.includes('web') || t.includes('frontend') || t.includes('front-end')) return '🌐';
    if (t.includes('backend') || t.includes('api') || t.includes('server')) return '⚙️';
    if (t.includes('full stack') || t.includes('fullstack')) return '🚀';
    if (t.includes('mobile') || t.includes('app')) return '📱';
    if (t.includes('consulting') || t.includes('consult')) return '💡';
    if (t.includes('design') || t.includes('ui') || t.includes('ux')) return '🎨';
    if (t.includes('devops') || t.includes('deployment') || t.includes('cloud')) return '☁️';
    if (t.includes('database') || t.includes('db')) return '🗄️';
    return '💼';
  };

  return (
    <div className="min-h-screen py-12 sm:py-16 lg:py-20 relative z-10 overflow-x-hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 sm:mb-16">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-white mb-4 break-words px-2">Services</h1>
          <div className="w-24 h-1 bg-gradient-to-r from-purple-400 to-pink-400 mx-auto rounded-full"></div>
        </div>
        
        <div className="space-y-6 sm:space-y-8">
          {activeData.map((service, index) => {
            const serviceData = getServiceData(service);
            const title = serviceData.name;
            const description = serviceData.description;
            const price = serviceData.price;

            return (
              <div 
                key={index} 
                className="group glass rounded-2xl shadow-xl p-4 sm:p-6 lg:p-8 card-hover border border-white/20 relative overflow-hidden"
              >
                {/* Background gradient effect */}
                <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${gradientColors[index % gradientColors.length]} opacity-10 rounded-full blur-2xl transform group-hover:scale-150 transition-transform duration-500`}></div>
                
                <div className="relative z-10 flex flex-col">
                  {/* Icon and Title */}
                  <div className="flex items-start gap-4 sm:gap-6 mb-4 sm:mb-6">
                    {/* Icon */}
                    <div className={`flex-shrink-0 w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-xl bg-gradient-to-br ${gradientColors[index % gradientColors.length]} flex items-center justify-center text-3xl sm:text-4xl md:text-5xl shadow-lg ring-2 ring-white/20 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500`}>
                      {getServiceIcon(title)}
                    </div>
                    
                    {/* Title */}
                    <div className="flex-1 min-w-0">
                      <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-white mb-2 sm:mb-3 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-purple-300 group-hover:to-pink-300 transition-all duration-500 break-words">
                        {title}
                      </h2>
                      
                      {/* Price */}
                      {price && (
                        <div className="flex items-center gap-2 bg-gradient-to-r from-purple-500/20 to-pink-500/20 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg border border-purple-400/30 group-hover:from-purple-500/30 group-hover:to-pink-500/30 group-hover:border-purple-400/50 group-hover:shadow-lg transition-all duration-300 backdrop-blur-sm w-fit mt-2">
                          <span className="text-white text-sm sm:text-base">💰</span>
                          <span className="text-white font-semibold text-sm sm:text-base break-words">
                            {price}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Description */}
                  {description && (
                    <div className="mb-4 sm:mb-6 pt-4 sm:pt-6 border-t border-white/10 group-hover:border-white/30 transition-colors duration-300">
                      <div className="bg-white/5 rounded-xl p-3 sm:p-4 border border-white/10 backdrop-blur-sm">
                        <p className="text-white/90 leading-relaxed text-sm sm:text-base group-hover:text-white transition-colors duration-300 break-words whitespace-pre-line">
                          {description}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Services;
