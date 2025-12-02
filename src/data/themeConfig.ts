import { allThemes } from './themeConfig/allThemes'
import type { ThemeConfig, ThemeDefinition, ThemeName } from './themeConfig/types'

const buildThemeConfig = (): ThemeConfig => {
  if (process.env.NODE_ENV !== 'production') {
    return allThemes
  }

  const activeThemeName = (process.env.NEXT_PUBLIC_THEME ?? 'default') as ThemeName
  const activeTheme = allThemes[activeThemeName] ?? allThemes.default

  return {
    default: activeTheme,
    [activeThemeName]: activeTheme,
  }
}

export const themeConfig = buildThemeConfig()

export const getThemeConfig = (themeName: ThemeName = 'default'): ThemeDefinition => {
  // In production, themeConfig is filtered, so check allThemes for dynamic themes from sheet
  return themeConfig[themeName] ?? allThemes[themeName] ?? themeConfig.default
}

/**
 * Accepts selectors like "aurora/default" or "aurora|noir|default" and resolves
 * the first available theme. Falls back to the default palette automatically.
 * 
 * Note: Checks allThemes instead of themeConfig to support dynamic theme selection
 * from sheet data, even in production builds where themeConfig is filtered.
 */
export const resolveThemeName = (selector?: string): ThemeName => {
  if (!selector) {
    return 'default'
  }

  const delimiters = /[|/,]+/
  const candidates = selector
    .split(delimiters)
    .map(candidate => candidate.trim())
    .filter(Boolean) as ThemeName[]

  for (const candidate of candidates) {
    // Check allThemes to support any theme from sheet data, even in production
    if (candidate in allThemes) {
      return candidate
    }
  }

  return 'default'
}

export const selectTheme = (selector?: string): ThemeDefinition => {
  const themeName = resolveThemeName(selector)
  return getThemeConfig(themeName)
}


