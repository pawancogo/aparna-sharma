import type { CSSProperties } from 'react'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import '@/src/index.css'
import { PortfolioDataProvider } from '@/src/contexts/PortfolioDataContext'
import { selectTheme } from '@/src/data/themeConfig'

const inter = Inter({ 
  subsets: ['latin'],
  display: 'swap',
  preload: true,
  variable: '--font-inter',
})

export const metadata: Metadata = {
  title: {
    default: 'Portfolio',
    template: '%s | Portfolio',
  },
  description: 'Professional Portfolio - Showcase your skills, experience, and projects',
  keywords: ['portfolio', 'resume', 'cv', 'professional', 'developer', 'designer'],
  authors: [{ name: 'Portfolio' }],
  creator: 'Portfolio',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'Portfolio',
    title: 'Portfolio',
    description: 'Professional Portfolio - Showcase your skills, experience, and projects',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Portfolio',
    description: 'Professional Portfolio - Showcase your skills, experience, and projects',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
    apple: '/favicon.svg',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const theme = selectTheme(process.env.NEXT_PUBLIC_THEME)

  // Map the current theme config to CSS custom properties on <html>
  // so any descendant stylesheet can stay in sync without importing TS modules.
  const overlay = theme.background.overlay

  const themeStyles = {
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
    '--theme-background-overlay-opacity': overlay ? overlay.opacity?.toString() ?? '0.35' : '0',
    '--theme-background-overlay-blend-mode': overlay?.blendMode ?? 'normal',
    '--theme-background-overlay-animation': overlay?.animation ?? 'none',
  } as CSSProperties

  return (
    <html lang="en" className={inter.variable} style={themeStyles}>
      <body className={inter.className} suppressHydrationWarning>
        <PortfolioDataProvider>
          {children}
        </PortfolioDataProvider>
      </body>
    </html>
  )
}
