/**
 * Data Fallback Utilities
 * Provides robust fallback values for missing or incomplete sheet data
 */

/**
 * Get value with multiple fallback options
 */
export function getValueWithFallback<T>(
  obj: any,
  keys: string[],
  fallback: T
): T {
  if (!obj) return fallback;
  
  for (const key of keys) {
    // Try exact match first
    if (obj[key] !== undefined && obj[key] !== null && obj[key] !== '') {
      return obj[key] as T;
    }
    
    // Try case variations
    const lowerKey = key.toLowerCase();
    const upperKey = key.toUpperCase();
    if (obj[lowerKey] !== undefined && obj[lowerKey] !== null && obj[lowerKey] !== '') {
      return obj[lowerKey] as T;
    }
    if (obj[upperKey] !== undefined && obj[upperKey] !== null && obj[upperKey] !== '') {
      return obj[upperKey] as T;
    }
    
    // Try with trimmed spaces (for Google Sheets column names with spaces)
    const trimmedKey = key.trim();
    if (trimmedKey !== key && obj[trimmedKey] !== undefined && obj[trimmedKey] !== null && obj[trimmedKey] !== '') {
      return obj[trimmedKey] as T;
    }
    
    // Try all object keys case-insensitively
    const objKeys = Object.keys(obj);
    const matchingKey = objKeys.find(k => k.toLowerCase() === key.toLowerCase() || k.trim().toLowerCase() === key.toLowerCase());
    if (matchingKey && obj[matchingKey] !== undefined && obj[matchingKey] !== null && obj[matchingKey] !== '') {
      return obj[matchingKey] as T;
    }
  }
  
  return fallback;
}

/**
 * Get string value with fallback
 */
export function getString(
  obj: any,
  keys: string[],
  fallback: string = ''
): string {
  const value = getValueWithFallback(obj, keys, fallback);
  return value ? String(value).trim() : fallback;
}

/**
 * Get array value with fallback
 */
export function getArray<T>(value: any, fallback: T[] = []): T[] {
  if (Array.isArray(value)) {
    return value.length > 0 ? value : fallback;
  }
  return fallback;
}

/**
 * Get number value with fallback
 */
export function getNumber(
  obj: any,
  keys: string[],
  fallback: number = 0
): number {
  const value = getValueWithFallback(obj, keys, fallback);
  if (typeof value === 'number') return value;
  const parsed = parseFloat(String(value));
  return isNaN(parsed) ? fallback : parsed;
}

/**
 * Get boolean value with fallback
 */
export function getBoolean(
  obj: any,
  keys: string[],
  fallback: boolean = false
): boolean {
  const value = getValueWithFallback(obj, keys, fallback);
  if (typeof value === 'boolean') return value;
  const str = String(value).toUpperCase().trim();
  return str === 'TRUE' || str === '1' || str === 'YES';
}

/**
 * Get URL with validation and fallback
 */
export function getUrl(
  obj: any,
  keys: string[],
  fallback: string = ''
): string {
  const url = getString(obj, keys, fallback);
  if (!url) return fallback;
  
  // Clean URL
  const cleaned = url.trim().replace(/^["']|["']$/g, '');
  
  // Validate URL format
  if (cleaned.startsWith('http://') || cleaned.startsWith('https://')) {
    return cleaned;
  }
  
  // If it looks like a URL but missing protocol, add https
  if (cleaned.includes('.') && !cleaned.includes(' ')) {
    return `https://${cleaned}`;
  }
  
  return cleaned || fallback;
}

/**
 * Get image URL with fallback to placeholder
 */
export function getImageUrl(
  obj: any,
  keys: string[],
  fallback: string = ''
): string {
  const url = getUrl(obj, keys, fallback);
  if (url) return url;
  
  // Return placeholder if no URL
  return fallback || 'https://via.placeholder.com/400?text=No+Image';
}

/**
 * Get date string with formatting
 */
export function getDateString(
  obj: any,
  keys: string[],
  fallback: string = ''
): string {
  const value = getString(obj, keys, fallback);
  if (!value) return fallback;
  
  // Try to format date if it's a valid date string
  try {
    const date = new Date(value);
    if (!isNaN(date.getTime())) {
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    }
  } catch (e) {
    // If parsing fails, return as-is
  }
  
  return value;
}

/**
 * Get comma-separated list as array
 */
export function getList(
  obj: any,
  keys: string[],
  fallback: string[] = []
): string[] {
  const value = getString(obj, keys, '');
  if (!value) return fallback;
  
  return value
    .split(',')
    .map(item => item.trim())
    .filter(item => item.length > 0);
}

/**
 * Default values for About/PersonalInfo sheet
 */
export const DEFAULT_ABOUT = {
  name: 'Portfolio Owner',
  title: 'Professional',
  summary: 'Welcome to my portfolio. Information will be updated soon.',
  profilePic: '',
  currentLocation: '',
  permanentLocation: '',
  email: '',
  experience: '',
  greeting: '',
};

/**
 * Default values for Skills sheet
 */
export const DEFAULT_SKILLS = {
  category: 'Other',
  skills: 'Coming Soon',
  icon: '📋',
};

/**
 * Default values for Experience sheet
 */
export const DEFAULT_EXPERIENCE = {
  company: 'Company Name',
  role: 'Job Title',
  startDate: '',
  endDate: 'Present',
  location: '',
  description: 'Experience details coming soon.',
  technologies: '',
};

/**
 * Default values for Projects sheet
 */
export const DEFAULT_PROJECT = {
  name: 'Project Name',
  description: 'Project description coming soon.',
  technologies: '',
  link: '',
  github: '',
  image: '',
};

/**
 * Default values for Services sheet
 */
export const DEFAULT_SERVICE = {
  name: 'Service Name',
  description: 'Service description coming soon.',
  price: 'Contact for pricing',
  icon: '🎯',
};

/**
 * Default values for Achievements sheet
 */
export const DEFAULT_ACHIEVEMENT = {
  title: 'Achievement Title',
  description: 'Achievement description coming soon.',
  date: '',
  organization: '',
  link: '',
};

/**
 * Default values for Contacts sheet
 */
export const DEFAULT_CONTACT = {
  name: 'Contact Method',
  type: 'email',
  value: '',
  icon: '📧',
};

/**
 * Get About data with fallbacks
 */
export function getAboutData(personalInfo: any) {
  return {
    name: getString(personalInfo, ['Name', 'name', 'NAME'], DEFAULT_ABOUT.name),
    title: getString(personalInfo, ['Title', 'title', 'TITLE'], DEFAULT_ABOUT.title),
    summary: getString(personalInfo, ['Summary', 'summary', 'SUMMARY'], DEFAULT_ABOUT.summary),
    profilePic: getImageUrl(personalInfo, ['Profile_pic', 'Profile Pic', 'profile_pic', 'profile pic', 'ProfilePic'], ''),
    currentLocation: getString(personalInfo, ['Current_Location', 'Current Location', 'current_location'], DEFAULT_ABOUT.currentLocation),
    permanentLocation: getString(personalInfo, ['Permanent_Location', 'Permanent Location', 'permanent_location'], DEFAULT_ABOUT.permanentLocation),
    email: getString(personalInfo, ['Email', 'email', 'EMAIL'], DEFAULT_ABOUT.email),
    experience: getString(personalInfo, ['Experience (Years)', 'Experience', 'experience'], DEFAULT_ABOUT.experience),
    greeting: getString(personalInfo, ['Greeting', 'greeting', 'Custom_Greeting', 'custom_greeting'], DEFAULT_ABOUT.greeting),
  };
}

/**
 * Get Skill data with fallbacks
 */
export function getSkillData(skill: any) {
  return {
    category: getString(skill, ['Category', 'category'], DEFAULT_SKILLS.category),
    skills: getString(skill, ['Skills', 'skills', 'Skill', 'skill'], DEFAULT_SKILLS.skills),
    icon: getString(skill, ['Icon', 'icon'], DEFAULT_SKILLS.icon),
  };
}

/**
 * Get Experience data with fallbacks
 */
export function getExperienceData(exp: any) {
  return {
    company: getString(exp, ['Company', 'company'], DEFAULT_EXPERIENCE.company),
    role: getString(exp, ['Role', 'role'], DEFAULT_EXPERIENCE.role),
    startDate: getString(exp, ['Start_Date', 'Start Date', 'start_date'], DEFAULT_EXPERIENCE.startDate),
    endDate: getString(exp, ['End_Date', 'End Date', 'end_date', 'Duration', 'duration'], DEFAULT_EXPERIENCE.endDate),
    location: getString(exp, ['Location', 'location'], DEFAULT_EXPERIENCE.location),
    description: getString(exp, ['Description', 'description'], DEFAULT_EXPERIENCE.description),
    technologies: getString(exp, ['Technologies', 'technologies', 'Tech', 'tech'], DEFAULT_EXPERIENCE.technologies),
  };
}

/**
 * Get Project data with fallbacks
 * Supports multiple field name variations for maximum flexibility
 */
export function getProjectData(project: any) {
  return {
    name: getString(project, [
      'Name', 'name', 'Project Name', 'project_name', 'Project_Name',
      'Title', 'title', 'Project Title', 'project_title'
    ], DEFAULT_PROJECT.name),
    description: getString(project, [
      'Description', 'description', 'Desc', 'desc', 'Summary', 'summary',
      'Details', 'details', 'About', 'about'
    ], DEFAULT_PROJECT.description),
    technologies: getString(project, [
      'Technologies', 'technologies', 'Tech', 'tech', 'Tech Stack', 'tech_stack',
      'Tech_Stack', 'Stack', 'stack', 'Tools', 'tools', 'Skills', 'skills'
    ], DEFAULT_PROJECT.technologies),
    link: getUrl(project, [
      'Link', 'link', 'URL', 'url', 'Live', 'live', 'Live Link', 'live_link',
      'Live_Link', 'Demo', 'demo', 'Demo URL', 'demo_url', 'Website', 'website'
    ], DEFAULT_PROJECT.link),
    github: getUrl(project, [
      'GitHub', 'github', 'Github', 'Git', 'git', 'Repository', 'repository',
      'Repo', 'repo', 'Source', 'source', 'Code', 'code'
    ], DEFAULT_PROJECT.github),
    image: getImageUrl(project, [
      'Image', 'image', 'Image_URL', 'image_url', 'Image URL', 'image url',
      'Picture', 'picture', 'Photo', 'photo', 'Screenshot', 'screenshot',
      'Thumbnail', 'thumbnail', 'Cover', 'cover', 'Banner', 'banner'
    ], DEFAULT_PROJECT.image),
    icon: getString(project, [
      'Icon', 'icon', 'Emoji', 'emoji', 'Symbol', 'symbol'
    ], ''),
    company: getString(project, [
      'Company', 'company', 'Organization', 'organization', 'Org', 'org',
      'Client', 'client', 'Client Name', 'client_name'
    ], ''),
    status: getString(project, [
      'Status', 'status', 'State', 'state', 'Phase', 'phase'
    ], ''),
    date: getString(project, [
      'Date', 'date', 'Created', 'created', 'Year', 'year', 'Completed', 'completed'
    ], ''),
  };
}

/**
 * Get Service data with fallbacks
 * Supports multiple field name variations including "Starting Price"
 */
export function getServiceData(service: any) {
  return {
    name: getString(service, [
      'Name', 'name', 'Title', 'title', 'Service Name', 'service_name',
      'Service_Name', 'Service', 'service'
    ], DEFAULT_SERVICE.name),
    description: getString(service, [
      'Description', 'description', 'Desc', 'desc', 'Summary', 'summary',
      'Details', 'details', 'About', 'about'
    ], DEFAULT_SERVICE.description),
    price: getString(service, [
      'Price', 'price', 'Starting Price', 'starting_price', 'Starting_Price',
      'Cost', 'cost', 'Pricing', 'pricing', 'Rate', 'rate', 'Fee', 'fee'
    ], DEFAULT_SERVICE.price),
    icon: getString(service, [
      'Icon', 'icon', 'Emoji', 'emoji', 'Symbol', 'symbol'
    ], DEFAULT_SERVICE.icon),
  };
}

/**
 * Get Achievement data with fallbacks
 * Supports multiple field name variations for maximum flexibility
 */
export function getAchievementData(achievement: any) {
  return {
    title: getString(achievement, [
      'Title', 'title', 'Name', 'name', 'Achievement', 'achievement',
      'Award', 'award', 'Award Title', 'award_title'
    ], DEFAULT_ACHIEVEMENT.title),
    description: getString(achievement, [
      'Description', 'description', 'Desc', 'desc', 'Summary', 'summary',
      'Details', 'details', 'About', 'about', 'Info', 'info'
    ], DEFAULT_ACHIEVEMENT.description),
    date: getDateString(achievement, [
      'Date', 'date', 'Year', 'year', 'When', 'when',
      'Received', 'received', 'Awarded', 'awarded', 'Completion Date', 'completion_date'
    ], DEFAULT_ACHIEVEMENT.date),
    organization: getString(achievement, [
      'Organization', 'organization', 'Org', 'org', 'Company', 'company',
      'Institution', 'institution', 'Awarding Body', 'awarding_body', 'Issuer', 'issuer'
    ], DEFAULT_ACHIEVEMENT.organization),
    link: getUrl(achievement, [
      'Link', 'link', 'URL', 'url', 'Website', 'website',
      'More Info', 'more_info', 'Details Link', 'details_link', 'Certificate', 'certificate'
    ], DEFAULT_ACHIEVEMENT.link),
    icon: getString(achievement, [
      'Icon', 'icon', 'Emoji', 'emoji', 'Symbol', 'symbol'
    ], ''),
  };
}

/**
 * Get Contact data with fallbacks
 * Supports Entity/Value format and Column-based format
 */
export function getContactData(contact: any) {
  return {
    name: getString(contact, [
      'Name', 'name', 'Entity', 'entity', 'Label', 'label',
      'Contact Name', 'contact_name', 'Type', 'type'
    ], DEFAULT_CONTACT.name),
    type: getString(contact, [
      'Type', 'type', 'Category', 'category', 'Kind', 'kind'
    ], DEFAULT_CONTACT.type),
    value: getString(contact, [
      'Value', 'value', 'Contact', 'contact', 'Info', 'info',
      'Data', 'data', 'URL', 'url', 'Link', 'link'
    ], DEFAULT_CONTACT.value),
    icon: getString(contact, [
      'Icon', 'icon', 'Emoji', 'emoji', 'Symbol', 'symbol'
    ], DEFAULT_CONTACT.icon),
  };
}

/**
 * Safe array access with fallback
 */
export function safeArray<T>(value: any, fallback: T[] = []): T[] {
  if (!value) return fallback;
  if (Array.isArray(value)) {
    return value.length > 0 ? value : fallback;
  }
  return fallback;
}

/**
 * Safe object access with fallback
 */
export function safeObject<T>(value: any, fallback: T): T {
  if (!value) return fallback;
  if (typeof value === 'object' && !Array.isArray(value)) {
    return value as T;
  }
  return fallback;
}
