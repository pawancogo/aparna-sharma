import type { BackgroundAnimationId } from '../backgroundAnimations/types'

export type BackgroundOverlay = {
  src: string
  size?: string
  repeat?: string
  position?: string
  opacity?: number
  blendMode?: string
  animation?: string
}

export type ThemeDefinition = {
  fonts: {
    body: string
    heading: string
  }
  colors: {
    textPrimary: string
    textSecondary: string
    surface: string
    border: string
    accent: string
  }
  background: {
    gradient: string
    overlay?: BackgroundOverlay | null
    animationId?: BackgroundAnimationId
  }
  gradients: {
    text: string
    accent: string
  }
  effects: {
    glassBackground: string
    glassBorder: string
    scrollbarTrack: string
    scrollbarThumb: string
    scrollbarThumbHover: string
    scrollbarThumbActive: string
  }
}

export type ThemeRecord = {
  default: ThemeDefinition
} & Record<string, ThemeDefinition>

export type ThemeConfig = ThemeRecord
export type ThemeName = keyof ThemeRecord

