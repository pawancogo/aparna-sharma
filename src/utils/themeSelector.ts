import type { PersonalInfo } from '@/src/types'

const DEFAULT_THEME_FALLBACK = 'default'

const normalizeKey = (key: string): string =>
  key
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')

const hasThemeKeyword = (key: string): boolean => normalizeKey(key).includes('theme')

const normalizeValue = (value: unknown): string | undefined => {
  if (value === undefined || value === null) {
    return undefined
  }

  const stringified = String(value).trim()
  return stringified.length > 0 ? stringified : undefined
}

/**
 * Extracts the first non-empty theme selector found in the About sheet data.
 * Accepts any column/key that contains the word "theme" (case-insensitive).
 */
export const getThemeSelectorFromAbout = (
  aboutData?: PersonalInfo[] | null,
): string | undefined => {
  if (!Array.isArray(aboutData) || aboutData.length === 0) {
    return undefined
  }

  for (const row of aboutData) {
    if (!row || typeof row !== 'object') {
      continue
    }

    for (const [key, rawValue] of Object.entries(row)) {
      if (!hasThemeKeyword(key)) {
        continue
      }

      const value = normalizeValue(rawValue)
      if (value) {
        return value
      }
    }
  }

  return undefined
}

/**
 * Builds a combined theme selector string using priority order.
 * Automatically appends the default theme fallback.
 */
export const buildThemeSelector = (
  ...candidates: Array<string | undefined | null>
): string => {
  const parts = candidates
    .map(candidate => normalizeValue(candidate))
    .filter((candidate): candidate is string => Boolean(candidate))

  parts.push(DEFAULT_THEME_FALLBACK)
  return parts.join('|')
}

export const buildThemePreference = (aboutData?: PersonalInfo[] | null): string => {
  const sheetTheme = getThemeSelectorFromAbout(aboutData)
  return buildThemeSelector(sheetTheme, process.env.NEXT_PUBLIC_THEME)
}


