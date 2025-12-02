/**
 * Dynamic Greeting Utility
 * Generates time-based and customizable greetings
 * Note: "Good Night" is a farewell, not a greeting, so we use appropriate meeting greetings
 */

export interface GreetingOptions {
  name?: string;
  customGreeting?: string;
  timeBased?: boolean;
}

/**
 * Get time-based greeting based on current hour
 * Note: "Good Night" is not used as it's a farewell, not a greeting
 * IMPORTANT: Returns safe default on server to prevent hydration mismatch
 */
export function getTimeBasedGreeting(): string {
  // Return safe default on server to prevent hydration mismatch
  // Server and client may have different timezones, causing different greetings
  if (typeof window === 'undefined') {
    return "Hello, I'm";
  }
  
  const hour = new Date().getHours();
  
  if (hour >= 5 && hour < 12) {
    return "Good Morning";
  } else if (hour >= 12 && hour < 17) {
    return "Good Afternoon";
  } else if (hour >= 17 && hour < 22) {
    return "Good Evening";
  } else {
    // For late night/early morning (22:00 - 4:59), use "Good Evening" 
    // as "Good Night" is a farewell, not a greeting when meeting someone
    return "Good Evening";
  }
}

/**
 * Get dynamic greeting with options
 */
export function getDynamicGreeting(options: GreetingOptions = {}): string {
  const { name, customGreeting, timeBased = true } = options;
  
  // If custom greeting is provided, use it
  if (customGreeting && customGreeting.trim()) {
    return customGreeting.trim();
  }
  
  // Use time-based greeting if enabled
  if (timeBased) {
    const timeGreeting = getTimeBasedGreeting();
    return name ? `${timeGreeting}, I'm ${name}` : `${timeGreeting}!`;
  }
  
  // Default greeting
  return name ? `Hello, I'm ${name}` : "Hello!";
}

/**
 * Get greeting message for display
 * Supports multiple formats from spreadsheet
 * Note: Always uses appropriate meeting greetings, never "Good Night" (which is a farewell)
 */
export function getGreetingMessage(
  personalInfo: any,
  defaultName: string = "Portfolio"
): string {
  // Priority order for greeting:
  // 1. Custom greeting field
  // 2. Greeting field
  // 3. Time-based greeting with name (default if no custom greeting)
  
  const customGreeting = 
    personalInfo?.Custom_Greeting || 
    personalInfo?.custom_greeting || 
    personalInfo?.Greeting || 
    personalInfo?.greeting || 
    '';
  
  const name = 
    personalInfo?.Name || 
    personalInfo?.name || 
    defaultName;
  
  // Use time-based greeting if no custom greeting is provided
  return getDynamicGreeting({
    name,
    customGreeting,
    timeBased: !customGreeting,
  });
}
