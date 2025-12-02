import { selectTheme } from './themeConfig'
import { allBackgroundAnimationPresets } from './backgroundAnimations/allPresets'
import type {
  BackgroundAnimation,
  BackgroundAnimationId,
  BackgroundAnimationPresets,
} from './backgroundAnimations/types'

const getAllowedAnimationIds = (): BackgroundAnimationId[] | undefined => {
  if (process.env.NODE_ENV !== 'production') {
    return undefined
  }

  const activeTheme = selectTheme(process.env.NEXT_PUBLIC_THEME)
  const ids = new Set<BackgroundAnimationId>()
  ids.add('canvas-default' as BackgroundAnimationId)
  if (activeTheme.background.animationId) {
    ids.add(activeTheme.background.animationId)
  }

  return Array.from(ids)
}

const buildAnimationPresets = (): BackgroundAnimationPresets => {
  const allowedIds = getAllowedAnimationIds()
  if (!allowedIds) {
    return allBackgroundAnimationPresets
  }

  const filtered: BackgroundAnimationPresets = {}
  for (const id of allowedIds) {
    const preset = allBackgroundAnimationPresets[id]
    if (preset) {
      filtered[id] = preset
    }
  }

  return filtered
}

export const backgroundAnimationPresets = buildAnimationPresets()

export const getBackgroundAnimation = (id?: BackgroundAnimationId): BackgroundAnimation | undefined => {
  if (!id) return undefined
  return backgroundAnimationPresets[id]
}

