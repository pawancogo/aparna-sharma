import type { BackgroundAnimationPresets } from './types'

export const allBackgroundAnimationPresets: BackgroundAnimationPresets = {
  'canvas-default': {
    type: 'custom',
    component: 'canvas-particles',
    props: {
      color: 'rgba(255, 255, 255, 0.12)',
    },
  },
  'noir-particles': {
    type: 'custom',
    component: 'canvas-particles',
    props: {
      color: 'rgba(34, 211, 238, 0.25)',
    },
  },
  'hologram-video': {
    type: 'video',
    src: 'https://storage.googleapis.com/coverr-main/mp4/Mt_Baker.mp4',
    poster: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1600&q=80',
    objectFit: 'cover',
    opacity: 0.55,
    loop: true,
    muted: true,
    playbackRate: 1,
  },
  'starlight-image': {
    type: 'image',
    src: 'https://images.unsplash.com/photo-1470229538611-16ba8c7ffbd7?auto=format&fit=crop&w=1600&q=80',
    objectFit: 'cover',
    opacity: 0.35,
    blur: 0,
  },
  'neon-loop-gif': {
    type: 'gif',
    src: 'https://media.giphy.com/media/l3q2RdD5JpnJ8W8pW/giphy.gif',
    objectFit: 'cover',
    opacity: 0.4,
    blur: 1,
  },
}

