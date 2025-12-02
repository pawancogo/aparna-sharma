/**
 * Environment Variables Utility - Next.js Version
 * Safely handles environment variables for Next.js (server and client)
 */

/**
 * Get environment variable with proper handling for undefined, null, or empty strings
 * Works on both server and client
 * @param key - Environment variable key (without NEXT_PUBLIC_ prefix)
 * @param defaultValue - Default value if env var is not available or empty
 * @returns The environment variable value or default value
 */
export function getEnvVar(key: string, defaultValue: string = ''): string {
  // In Next.js, client-side uses NEXT_PUBLIC_ prefix, server-side can use any
  const value = typeof window !== 'undefined' 
    ? (process.env[`NEXT_PUBLIC_${key}`] || process.env[key])
    : process.env[key]
  
  // Handle undefined, null, or empty string
  if (value === undefined || value === null || value === '') {
    return defaultValue
  }
  
  return String(value).trim()
}

/**
 * Get required environment variable
 * Throws error if not available or empty
 * @param key - Environment variable key
 * @param errorMessage - Custom error message
 * @returns The environment variable value
 * @throws Error if variable is not available or empty
 */
export function getRequiredEnvVar(key: string, errorMessage?: string): string {
  const value = getEnvVar(key)
  
  if (!value) {
    const message = errorMessage || `Required environment variable ${key} is not set or is empty. Please check your .env file.`
    throw new Error(message)
  }
  
  return value
}

/**
 * Get boolean environment variable
 * @param key - Environment variable key
 * @param defaultValue - Default value if env var is not available
 * @returns Boolean value
 */
export function getBooleanEnvVar(key: string, defaultValue: boolean = false): boolean {
  const value = getEnvVar(key)
  
  if (!value) {
    return defaultValue
  }
  
  const normalized = String(value).trim().toLowerCase()
  return normalized === 'true' || normalized === '1' || normalized === 'yes'
}

/**
 * Get optional environment variable (returns undefined if not available or empty)
 * @param key - Environment variable key
 * @returns The environment variable value or undefined
 */
export function getOptionalEnvVar(key: string): string | undefined {
  const value = typeof window !== 'undefined' 
    ? (process.env[`NEXT_PUBLIC_${key}`] || process.env[key])
    : process.env[key]
  
  // Handle undefined, null, or empty string
  if (value === undefined || value === null || value === '') {
    return undefined
  }
  
  const trimmed = String(value).trim()
  return trimmed === '' ? undefined : trimmed
}

/**
 * Check if environment variable is available and not empty
 * @param key - Environment variable key
 * @returns True if variable is available and not empty
 */
export function isEnvVarAvailable(key: string): boolean {
  const value = typeof window !== 'undefined' 
    ? (process.env[`NEXT_PUBLIC_${key}`] || process.env[key])
    : process.env[key]
  return value !== undefined && value !== null && String(value).trim() !== ''
}
