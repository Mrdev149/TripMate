import type { CSSProperties } from 'react'

type HeroTextStyle = CSSProperties &
  Record<
    | '--hero-nav-foreground'
    | '--hero-slide-heading'
    | '--hero-slide-accent'
    | '--hero-slide-supporting',
    string
  >

export const fixedHeroTextStyle: HeroTextStyle = {
  '--hero-nav-foreground': '#075e61',
  '--hero-slide-heading': '#075e61',
  '--hero-slide-accent': '#075e61',
  '--hero-slide-supporting': '#475569',
}
