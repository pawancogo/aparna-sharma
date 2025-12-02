export type BackgroundAnimationImage = {
  type: 'image' | 'gif'
  src: string
  objectFit?: 'cover' | 'contain' | 'fill'
  opacity?: number
  blur?: number
}

export type BackgroundAnimationVideo = {
  type: 'video'
  src: string
  poster?: string
  objectFit?: 'cover' | 'contain' | 'fill'
  opacity?: number
  loop?: boolean
  muted?: boolean
  playbackRate?: number
}

export type BackgroundAnimationCustom = {
  type: 'custom'
  component: 'canvas-particles' | string
  props?: Record<string, unknown>
}

export type BackgroundAnimation =
  | BackgroundAnimationImage
  | BackgroundAnimationVideo
  | BackgroundAnimationCustom

export type BackgroundAnimationPresets = Record<string, BackgroundAnimation>

export type BackgroundAnimationId = keyof BackgroundAnimationPresets

