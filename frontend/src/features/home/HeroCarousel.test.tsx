import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthContext, type AuthContextValue } from '../../auth/AuthContext'
import { AppThemeProvider } from '../../theme/AppThemeProvider'
import { HeroCarousel } from './HeroCarousel'

const authValue: AuthContextValue = {
  user: null,
  loading: false,
  login: async () => {
    throw new Error('Not used in carousel tests')
  },
  register: async () => {
    throw new Error('Not used in carousel tests')
  },
  logout: () => undefined,
  refreshUser: async () => {
    throw new Error('Not used in carousel tests')
  },
}

function setReducedMotion(reduced: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: reduced && query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  )
}

function renderCarousel(authMode: 'idle' | 'login' | 'signup' = 'idle') {
  return render(
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthContext.Provider value={authValue}>
        <AppThemeProvider>
          <HeroCarousel
            ctaHref="/register"
            ctaLabel="Get started"
            authMode={authMode}
            onAuthModeChange={() => undefined}
            onCloseAuth={() => undefined}
          />
        </AppThemeProvider>
      </AuthContext.Provider>
    </MemoryRouter>,
  )
}

function advance(milliseconds: number) {
  act(() => {
    vi.advanceTimersByTime(milliseconds)
  })
}

describe('hero carousel', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    setReducedMotion(false)
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('automatically advances every three seconds and loops through four slides', () => {
    renderCarousel()

    const carousel = screen.getByRole('region', { name: 'Trip inspiration' })
    expect(carousel).toHaveAttribute('aria-roledescription', 'carousel')
    expect(within(carousel).getByRole('group', { name: /1 of 4/i })).toBeInTheDocument()

    advance(2999)
    expect(within(carousel).getByRole('group', { name: /1 of 4/i })).toBeInTheDocument()
    advance(1)
    expect(within(carousel).getByRole('group', { name: /2 of 4/i })).toBeInTheDocument()

    advance(9000)
    expect(within(carousel).getByRole('group', { name: /1 of 4/i })).toBeInTheDocument()
  })

  it.each([
    ['login', 'Sign in to TripMate'],
    ['signup', 'Create your account'],
  ] as const)('keeps the %s form visible without changing themes', (authMode, heading) => {
    renderCarousel(authMode)

    const carousel = screen.getByRole('region', { name: 'Trip inspiration' })
    const activeSlide = within(carousel).getByRole('group').getAttribute('aria-label')
    const initialAccent = carousel.style.getPropertyValue('--hero-accent')
    const firstInput = screen.getByLabelText(authMode === 'login' ? 'Email address' : 'Full name')
    fireEvent.blur(firstInput, { relatedTarget: document.body })

    advance(9000)
    fireEvent.touchStart(carousel, { touches: [{ clientX: 240 }] })
    fireEvent.touchEnd(carousel, { changedTouches: [{ clientX: 120 }] })

    expect(within(carousel).getByRole('group').getAttribute('aria-label')).toBe(activeSlide)
    expect(within(carousel).getByRole('heading', { name: heading })).toBeInTheDocument()
    expect(carousel.style.getPropertyValue('--hero-accent')).toBe(initialAccent)
  })

  it('pauses autoplay while hovered or while a carousel control has focus', () => {
    renderCarousel()

    const carousel = screen.getByRole('region', { name: 'Trip inspiration' })
    fireEvent.mouseEnter(carousel)
    expect(carousel).toHaveAttribute('aria-live', 'polite')
    advance(3000)
    expect(within(carousel).getByRole('group', { name: /1 of 4/i })).toBeInTheDocument()

    fireEvent.mouseLeave(carousel)
    const cta = within(carousel).getByRole('link', { name: 'Get started' })
    fireEvent.focus(cta)
    advance(3000)
    expect(within(carousel).getByRole('group', { name: /1 of 4/i })).toBeInTheDocument()

    fireEvent.blur(cta, { relatedTarget: document.body })
    advance(3000)
    expect(within(carousel).getByRole('group', { name: /2 of 4/i })).toBeInTheDocument()
  })

  it('changes slides with dots and restarts the autoplay timer', () => {
    renderCarousel()

    advance(2000)
    fireEvent.click(screen.getByRole('button', { name: /Go to slide 3: TripMate makes it easy/ }))
    expect(screen.getByRole('group', { name: /3 of 4/i })).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /Go to slide 3: TripMate makes it easy/ }),
    ).toHaveAttribute('aria-pressed', 'true')

    advance(2000)
    fireEvent.click(screen.getByRole('button', { name: /Go to slide 3: TripMate makes it easy/ }))
    advance(2999)
    expect(screen.getByRole('group', { name: /3 of 4/i })).toBeInTheDocument()
    advance(1)
    expect(screen.getByRole('group', { name: /4 of 4/i })).toBeInTheDocument()
  })

  it('supports arrow buttons, dot navigation, and touch swipes', () => {
    renderCarousel()

    const carousel = screen.getByRole('region', { name: 'Trip inspiration' })
    fireEvent.click(within(carousel).getByRole('button', { name: 'Next slide' }))
    expect(screen.getByRole('group', { name: /2 of 4/i })).toBeInTheDocument()
    fireEvent.click(within(carousel).getByRole('button', { name: 'Previous slide' }))
    expect(screen.getByRole('group', { name: /1 of 4/i })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Go to slide 2:/ }))
    expect(screen.getByRole('group', { name: /2 of 4/i })).toBeInTheDocument()

    fireEvent.touchStart(carousel, { touches: [{ clientX: 240 }] })
    fireEvent.touchEnd(carousel, { changedTouches: [{ clientX: 160 }] })
    expect(screen.getByRole('group', { name: /3 of 4/i })).toBeInTheDocument()
  })

  it('updates the tropical theme and illustration for each selected slide', () => {
    renderCarousel()

    const carousel = screen.getByRole('region', { name: 'Trip inspiration' })
    expect(carousel.style.getPropertyValue('--hero-bg-start')).toBe('#d5ef6d')
    expect(carousel.style.getPropertyValue('--hero-accent')).toBe('#155d42')
    expect(
      within(carousel).getByRole('img', {
        name: /winding road through a lush tropical island/i,
      }),
    ).toBeInTheDocument()
    expect(
      within(carousel).getByRole('heading', { name: 'Bring everyone along. One trip, all together.' }),
    ).toBeInTheDocument()
    expect(within(carousel).getByText(/invite friends by email/i)).toBeInTheDocument()

    fireEvent.click(within(carousel).getByRole('button', { name: /Go to slide 2:/ }))
    expect(carousel.style.getPropertyValue('--hero-bg-start')).toBe('#fff09a')
    expect(carousel.style.getPropertyValue('--hero-accent')).toBe('#075e61')
    expect(
      within(carousel).getByRole('heading', { name: 'Keep costs clear. Split with confidence.' }),
    ).toBeInTheDocument()
    expect(within(carousel).getByText(/track shared expenses/i)).toBeInTheDocument()
    expect(
      within(carousel).getByRole('img', {
        name: /tropical beach at sunrise with turquoise waves/i,
      }),
    ).toBeInTheDocument()

    fireEvent.click(within(carousel).getByRole('button', { name: /Go to slide 3:/ }))
    expect(carousel.style.getPropertyValue('--hero-bg-start')).toBe('#171b50')
    expect(carousel.style.getPropertyValue('--hero-accent')).toBe('#ffd166')
    expect(
      within(carousel).getByRole('img', { name: /tropical night skyline/i }),
    ).toBeInTheDocument()
    expect(
      within(carousel).getByRole('heading', { name: 'TripMate makes it easy. Better trips, together.' }),
    ).toBeInTheDocument()
    expect(within(carousel).getByText(/bring your people and plans together/i)).toBeInTheDocument()

    fireEvent.click(within(carousel).getByRole('button', { name: /Go to slide 4:/ }))
    expect(carousel.style.getPropertyValue('--hero-bg-start')).toBe('#ade5fa')
    expect(carousel.style.getPropertyValue('--hero-accent')).toBe('#14594f')
    expect(
      within(carousel).getByRole('img', { name: /layered teal mountains/i }),
    ).toBeInTheDocument()
    expect(
      within(carousel).getByRole('heading', { name: 'A plan for every day. Room for detours.' }),
    ).toBeInTheDocument()
    expect(within(carousel).getByText(/build a shared itinerary/i)).toBeInTheDocument()
  })

  it('uses the Inter fallback font for each hero quote without changing its size', () => {
    renderCarousel()

    const carousel = screen.getByRole('region', { name: 'Trip inspiration' })
    const headlines = [
      'Bring everyone along. One trip, all together.',
      'Keep costs clear. Split with confidence.',
      'TripMate makes it easy. Better trips, together.',
      'A plan for every day. Room for detours.',
    ]

    headlines.forEach((headline, index) => {
      const heading = within(carousel).getByRole('heading', { name: headline })

      expect(heading).toHaveClass(
        'hero-carousel-heading',
        'text-4xl',
        'sm:text-5xl',
        'lg:text-6xl',
      )

      if (index < headlines.length - 1) {
        fireEvent.click(within(carousel).getByRole('button', { name: new RegExp(`Go to slide ${index + 2}:`) }))
      }
    })
  })

  it('shifts the copy column left on desktop for every theme without affecting mobile layout', () => {
    renderCarousel()

    const carousel = screen.getByRole('region', { name: 'Trip inspiration' })

    for (let index = 0; index < 4; index += 1) {
      const slide = within(carousel).getByRole('group', { name: new RegExp(`${index + 1} of 4`) })
      const copy = slide.querySelector('.hero-carousel-copy')

      expect(copy).toHaveClass('lg:-ml-8', 'xl:-ml-8', '2xl:-ml-24')

      if (index < 3) {
        fireEvent.click(within(carousel).getByRole('button', { name: new RegExp(`Go to slide ${index + 2}:`) }))
      }
    }
  })

  it('hides the visible theme labels and keeps the copy shifted left on desktop', () => {
    renderCarousel()

    const carousel = screen.getByRole('region', { name: 'Trip inspiration' })
    const copy = within(carousel)
      .getByRole('group', { name: /1 of 4/ })
      .querySelector('.hero-carousel-copy')
    const themeNames = ['City breaks', 'Beach days', 'Mountain escapes', 'Open-road trips']

    expect(copy).toHaveClass('lg:-ml-8', 'xl:-ml-8', '2xl:-ml-24')

    themeNames.forEach((themeName, index) => {
      expect(within(carousel).queryByText(themeName)).not.toBeInTheDocument()

      if (index < themeNames.length - 1) {
        fireEvent.click(within(carousel).getByRole('button', { name: new RegExp(`Go to slide ${index + 2}:`) }))
      }
    })
  })

  it('blends each illustration into its theme without a framed or opaque box', () => {
    renderCarousel()

    const carousel = screen.getByRole('region', { name: 'Trip inspiration' })

    for (let index = 0; index < 4; index += 1) {
      const illustration = within(carousel).getByRole('img')
      const illustrationWrapper = illustration.parentElement

      expect(illustration).not.toHaveClass('rounded-[1.8rem]')
      expect(illustration?.querySelector('rect[width="640"][height="500"]')).not.toBeInTheDocument()
      expect(illustrationWrapper?.className).not.toMatch(/border|shadow|rounded|p-1/)
      expect(illustrationWrapper).not.toHaveAttribute('style')

      if (index < 3) {
        fireEvent.click(within(carousel).getByRole('button', { name: new RegExp(`Go to slide ${index + 2}:`) }))
      }
    }
  })

  it('does not autoplay or animate when reduced motion is requested', () => {
    setReducedMotion(true)
    renderCarousel()

    const carousel = screen.getByRole('region', { name: 'Trip inspiration' })
    expect(carousel).toHaveAttribute('aria-live', 'polite')
    expect(within(carousel).getByRole('group', { name: /1 of 4/i })).not.toHaveClass(
      'hero-carousel-fade',
    )

    advance(9000)
    expect(within(carousel).getByRole('group', { name: /1 of 4/i })).toBeInTheDocument()
  })
})