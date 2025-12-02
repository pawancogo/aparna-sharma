// Get email domain logo
export const getEmailLogo = (email: string): string => {
  if (!email) return '📧';
  const domain = email.split('@')[1]?.toLowerCase() || '';
  
  if (domain.includes('gmail')) return '📧'; // Gmail
  if (domain.includes('outlook') || domain.includes('hotmail') || domain.includes('live')) return '📧'; // Outlook
  if (domain.includes('yahoo')) return '📧'; // Yahoo
  if (domain.includes('protonmail') || domain.includes('proton')) return '📧'; // ProtonMail
  return '📧'; // Default
};

// Get technology icon based on name
export const getTechIcon = (techName: string): string => {
  if (!techName) return '💻';
  const tech = techName.toLowerCase().trim();
  
  // Frontend
  if (tech.includes('react')) return '⚛️';
  if (tech.includes('vue')) return '🟢';
  if (tech.includes('angular')) return '🅰️';
  if (tech.includes('javascript') || tech.includes('js')) return '📜';
  if (tech.includes('typescript') || tech.includes('ts')) return '📘';
  if (tech.includes('html')) return '🌐';
  if (tech.includes('css') || tech.includes('tailwind') || tech.includes('scss') || tech.includes('sass')) return '🎨';
  if (tech.includes('next')) return '▲';
  if (tech.includes('nuxt')) return '💚';
  
  // Backend
  if (tech.includes('node') || tech.includes('nodejs')) return '🟢';
  if (tech.includes('python')) return '🐍';
  if (tech.includes('ruby') || tech.includes('rails')) return '💎';
  if (tech.includes('java')) return '☕';
  if (tech.includes('php')) return '🐘';
  if (tech.includes('go') || tech.includes('golang')) return '🐹';
  if (tech.includes('rust')) return '🦀';
  
  // Databases
  if (tech.includes('mysql')) return '🗄️';
  if (tech.includes('postgres') || tech.includes('postgresql')) return '🐘';
  if (tech.includes('mongodb')) return '🍃';
  if (tech.includes('redis')) return '🔴';
  if (tech.includes('sqlite')) return '💾';
  
  // Cloud & DevOps
  if (tech.includes('aws')) return '☁️';
  if (tech.includes('azure')) return '☁️';
  if (tech.includes('gcp') || tech.includes('google cloud')) return '☁️';
  if (tech.includes('docker')) return '🐳';
  if (tech.includes('kubernetes') || tech.includes('k8s')) return '☸️';
  if (tech.includes('git')) return '🔀';
  if (tech.includes('github')) return '🐙';
  if (tech.includes('gitlab')) return '🦊';
  
  // Tools & Frameworks
  if (tech.includes('graphql')) return '🔷';
  if (tech.includes('rest')) return '🌐';
  if (tech.includes('redux')) return '🔄';
  if (tech.includes('mobx')) return '📦';
  if (tech.includes('webpack')) return '📦';
  if (tech.includes('vite')) return '⚡';
  if (tech.includes('npm') || tech.includes('yarn') || tech.includes('pnpm')) return '📦';
  
  // Mobile
  if (tech.includes('react native')) return '📱';
  if (tech.includes('flutter')) return '🦋';
  if (tech.includes('swift')) return '🍎';
  if (tech.includes('kotlin') || tech.includes('android')) return '🤖';
  
  return '💻'; // Default
};

// Get category icon for Skills
export const getCategoryIcon = (category: string): string => {
  if (!category) return '⚡';
  const cat = category.toLowerCase().trim();
  
  if (cat.includes('frontend') || cat.includes('front-end') || cat.includes('front end')) return '🎨';
  if (cat.includes('backend') || cat.includes('back-end') || cat.includes('back end')) return '⚙️';
  if (cat.includes('database') || cat.includes('db')) return '🗄️';
  if (cat.includes('cloud') || cat.includes('devops') || cat.includes('deployment')) return '☁️';
  if (cat.includes('mobile') || cat.includes('app')) return '📱';
  if (cat.includes('tool') || cat.includes('library') || cat.includes('framework')) return '🛠️';
  if (cat.includes('language') || cat.includes('programming')) return '💻';
  if (cat.includes('ui') || cat.includes('ux') || cat.includes('design')) return '✨';
  
  return '⚡'; // Default
};

// Get project icon based on project type/name
export const getProjectIcon = (projectName: string, techStack?: string): string => {
  if (!projectName && !techStack) return '🚀';
  const name = (projectName || '').toLowerCase();
  const stack = (techStack || '').toLowerCase();
  
  if (name.includes('ecommerce') || name.includes('shop') || name.includes('store')) return '🛒';
  if (name.includes('blog') || name.includes('cms')) return '📝';
  if (name.includes('dashboard') || name.includes('admin')) return '📊';
  if (name.includes('api') || name.includes('backend')) return '🔌';
  if (name.includes('mobile') || name.includes('app')) return '📱';
  if (name.includes('game')) return '🎮';
  if (name.includes('social') || name.includes('network')) return '👥';
  if (name.includes('finance') || name.includes('payment') || name.includes('bank')) return '💰';
  if (name.includes('health') || name.includes('medical')) return '🏥';
  if (name.includes('education') || name.includes('learn')) return '📚';
  if (name.includes('music') || name.includes('audio')) return '🎵';
  if (name.includes('video') || name.includes('stream')) return '🎬';
  
  // Check tech stack
  if (stack.includes('react') || stack.includes('vue') || stack.includes('angular')) return '⚛️';
  if (stack.includes('node') || stack.includes('python') || stack.includes('ruby')) return '⚙️';
  
  return '🚀'; // Default
};

// Get achievement icon based on type
export const getAchievementIcon = (title: string, description?: string): string => {
  if (!title) return '🏆';
  const text = (title + ' ' + (description || '')).toLowerCase();
  
  if (text.includes('certificate') || text.includes('certification')) return '📜';
  if (text.includes('award') || text.includes('winner')) return '🥇';
  if (text.includes('hackathon')) return '💡';
  if (text.includes('competition') || text.includes('contest')) return '🎯';
  if (text.includes('publication') || text.includes('paper')) return '📄';
  if (text.includes('speaker') || text.includes('talk') || text.includes('presentation')) return '🎤';
  if (text.includes('open source') || text.includes('contribut')) return '🌟';
  if (text.includes('leadership') || text.includes('lead')) return '👑';
  if (text.includes('mentor') || text.includes('teach')) return '🎓';
  if (text.includes('volunteer')) return '🤝';
  
  return '🏆'; // Default
};

// Get company icon based on company name and role
export const getCompanyIcon = (company: string, role?: string): string => {
  if (!company) return '💼';
  const comp = company.toLowerCase();
  const roleLower = (role || '').toLowerCase();
  
  // Tech companies
  if (comp.includes('google')) return '🔵';
  if (comp.includes('microsoft')) return '🪟';
  if (comp.includes('amazon') || comp.includes('aws')) return '📦';
  if (comp.includes('apple')) return '🍎';
  if (comp.includes('meta') || comp.includes('facebook')) return '📘';
  if (comp.includes('netflix')) return '🎬';
  if (comp.includes('twitter') || comp.includes('x.com')) return '🐦';
  if (comp.includes('linkedin')) return '💼';
  if (comp.includes('github')) return '🐙';
  if (comp.includes('uber')) return '🚗';
  if (comp.includes('airbnb')) return '🏠';
  
  // Industry types
  if (comp.includes('startup') || comp.includes('tech')) return '🚀';
  if (comp.includes('consulting') || comp.includes('consultancy')) return '💡';
  if (comp.includes('bank') || comp.includes('finance') || comp.includes('financial')) return '💰';
  if (comp.includes('health') || comp.includes('medical')) return '🏥';
  if (comp.includes('education') || comp.includes('university')) return '🎓';
  if (comp.includes('e-commerce') || comp.includes('ecommerce') || comp.includes('shop')) return '🛒';
  if (comp.includes('food') || comp.includes('restaurant')) return '🍽️';
  if (comp.includes('travel') || comp.includes('tourism')) return '✈️';
  if (comp.includes('media') || comp.includes('news')) return '📰';
  if (comp.includes('sports') || comp.includes('fitness')) return '⚽';
  
  // Role-based icons
  if (roleLower.includes('developer') || roleLower.includes('engineer') || roleLower.includes('programmer')) return '💻';
  if (roleLower.includes('designer') || roleLower.includes('ui') || roleLower.includes('ux')) return '🎨';
  if (roleLower.includes('manager') || roleLower.includes('lead') || roleLower.includes('director')) return '👔';
  if (roleLower.includes('analyst') || roleLower.includes('data')) return '📊';
  if (roleLower.includes('architect')) return '🏗️';
  if (roleLower.includes('devops') || roleLower.includes('sre')) return '⚙️';
  if (roleLower.includes('qa') || roleLower.includes('test')) return '🧪';
  if (roleLower.includes('consultant') || roleLower.includes('freelance')) return '💼';
  
  return '💼'; // Default
};

// Social media icons as SVG components with colorful branding and white background
export const GitHubIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="24" height="24" rx="4" fill="white"/>
    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" fill="#181717"/>
  </svg>
);

export const LinkedInIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="24" height="24" rx="4" fill="white"/>
    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" fill="#0077B5"/>
  </svg>
);

export const GmailIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="24" height="24" rx="4" fill="white"/>
    <path d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z" fill="#EA4335"/>
    <path d="M12 9.548l6.545-4.91L12 0 5.455 4.64 12 9.548z" fill="#4285F4"/>
    <path d="M12 16.64l6.545-4.91v-9.273L12 9.548 5.455 2.456v9.273L12 16.64z" fill="#34A853"/>
    <path d="M5.455 2.456L12 9.548l6.545-7.092L12 0 5.455 2.456z" fill="#FBBC04"/>
  </svg>
);

export const OutlookIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="24" height="24" rx="4" fill="white"/>
    <path d="M7.5 21H2.352c-.412 0-.96-.192-1.224-.48L11.976 2.064c.192-.288.48-.576.864-.576s.672.288.864.576L23.88 20.52c-.24.288-.792.48-1.2.48H18.48l-5.472-9.6-5.568 9.6zm.816-12.672c-.624 0-1.152.432-1.344 1.008L3.264 19.2h4.8l2.784-4.992 2.88 4.992h4.8l-4.416-7.776c-.24-.48-.72-1.008-1.344-1.008z" fill="#0078D4"/>
  </svg>
);
