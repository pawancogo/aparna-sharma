'use client'

import { useMemo } from 'react'
import { selectTheme } from '@/src/data/themeConfig'
import { getBackgroundAnimation } from '@/src/data/backgroundAnimations'
import type { BackgroundAnimation } from '@/src/data/backgroundAnimations/types'
import CanvasParticles from '@/src/components/backgrounds/CanvasParticles'
import { usePortfolioData } from '@/src/contexts/PortfolioDataContext'

type CustomAnimationRenderer = (props?: Record<string, unknown>) => JSX.Element | null

const customAnimationRegistry: Record<string, CustomAnimationRenderer> = {
  'canvas-particles': props => <CanvasParticles color={props?.color as string | undefined} />,
}

const AnimatedBackground = () => {
  const { themeSelector } = usePortfolioData()
  const theme = useMemo(() => selectTheme(themeSelector), [themeSelector])
  const animationLayer: BackgroundAnimation =
    getBackgroundAnimation(theme.background.animationId) ?? getBackgroundAnimation('canvas-default')!

  if (!animationLayer) {
    return null
  }

  if (animationLayer.type === 'image' || animationLayer.type === 'gif') {
    return (
      <div className="fixed inset-0 pointer-events-none z-0">
        <img
          src={animationLayer.src}
          alt=""
          aria-hidden
          className="h-full w-full"
          style={{
            objectFit: animationLayer.objectFit ?? 'cover',
            opacity: animationLayer.opacity ?? 0.45,
            filter: animationLayer.blur ? `blur(${animationLayer.blur}px)` : undefined,
          }}
        />
      </div>
    )
  }

  if (animationLayer.type === 'video') {
    return (
      <div className="fixed inset-0 pointer-events-none z-0">
        <video
          src={animationLayer.src}
          poster={animationLayer.poster}
          className="h-full w-full"
          style={{
            objectFit: animationLayer.objectFit ?? 'cover',
            opacity: animationLayer.opacity ?? 0.5,
          }}
          autoPlay
          loop={animationLayer.loop ?? true}
          muted={animationLayer.muted ?? true}
          playsInline
        />
      </div>
    )
  }

  if (animationLayer.type === 'custom') {
    const renderer = customAnimationRegistry[animationLayer.component]
    if (renderer) {
      return renderer(animationLayer.props)
    }
    return null
  }

  return null
}

export default AnimatedBackground
