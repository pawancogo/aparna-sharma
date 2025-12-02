import type { ThemeDefinition } from '@/src/data/themeConfig/types'

export const themeToCssVariables = (theme: ThemeDefinition): Record<string, string> => {
  const overlay = theme.background.overlay

  return {
    '--theme-font-body': theme.fonts.body,
    '--theme-font-heading': theme.fonts.heading,
    '--theme-color-text-primary': theme.colors.textPrimary,
    '--theme-color-text-secondary': theme.colors.textSecondary,
    '--theme-color-surface': theme.colors.surface,
    '--theme-color-border': theme.colors.border,
    '--theme-color-accent': theme.colors.accent,
    '--theme-gradient-background': theme.background.gradient,
    '--theme-gradient-text': theme.gradients.text,
    '--theme-gradient-accent': theme.gradients.accent,
    '--theme-glass-background': theme.effects.glassBackground,
    '--theme-glass-border': theme.effects.glassBorder,
    '--theme-scrollbar-track': theme.effects.scrollbarTrack,
    '--theme-scrollbar-thumb': theme.effects.scrollbarThumb,
    '--theme-scrollbar-thumb-hover': theme.effects.scrollbarThumbHover,
    '--theme-scrollbar-thumb-active': theme.effects.scrollbarThumbActive,
    '--theme-background-overlay-image': overlay ? `url('${overlay.src}')` : 'none',
    '--theme-background-overlay-size': overlay?.size ?? 'cover',
    '--theme-background-overlay-repeat': overlay?.repeat ?? 'no-repeat',
    '--theme-background-overlay-position': overlay?.position ?? 'center',
    '--theme-background-overlay-opacity': overlay ? `${overlay.opacity ?? 0.35}` : '0',
    '--theme-background-overlay-blend-mode': overlay?.blendMode ?? 'normal',
    '--theme-background-overlay-animation': overlay?.animation ?? 'none',
  }
}


