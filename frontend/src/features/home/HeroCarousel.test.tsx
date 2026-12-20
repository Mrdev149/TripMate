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

  it('shows a photo that matches each slide theme', () => {
    renderCarousel()

    const carousel = screen.getByRole('region', { name: 'Trip inspiration' })
    const photo = () => within(carousel).getByRole('img')

    expect(photo()).toHaveAttribute('src', '/images/hero/friendss.png')
    expect(photo()).toHaveAttribute(
      'alt',
      'Friends sitting together with their arms around one another while enjoying a view.',
    )

    advance(3000)
    expect(photo()).toHaveAttribute('src', '/images/hero/expenses.png')
    expect(photo()).toHaveAttribute(
      'alt',
      'A calculator and tax papers being used to review expenses.',
    )

    advance(3000)
    expect(photo()).toHaveAttribute('src', '/images/hero/traveler.png')

    advance(3000)
    expect(photo()).toHaveAttribute('src', '/images/hero/planning.png')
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

  it('keeps hero headlines green and supporting copy slate as slides change', () => {
    renderCarousel()

    const carousel = screen.getByRole('region', { name: 'Trip inspiration' })
    const appRoot = carousel.closest<HTMLElement>('.app-theme-root')
    const expectReferenceColors = () => {
      expect(appRoot?.style.getPropertyValue('--hero-slide-heading')).toBe('#075e61')
      expect(appRoot?.style.getPropertyValue('--hero-slide-accent')).toBe('#075e61')
      expect(appRoot?.style.getPropertyValue('--hero-slide-supporting')).toBe('#475569')
    }

    expectReferenceColors()
    expect(
      within(carousel).getByRole('img', {
        name: /friends sitting together with their arms around one another/i,
      }),
    ).toBeInTheDocument()
    expect(
      within(carousel).getByRole('heading', {
        name: 'Bring everyone along. One trip, all together.',
      }),
    ).toBeInTheDocument()
    expect(within(carousel).getByText(/invite friends by email/i)).toBeInTheDocument()

    fireEvent.click(within(carousel).getByRole('button', { name: /Go to slide 2:/ }))
    expectReferenceColors()
    expect(
      within(carousel).getByRole('heading', { name: 'Keep costs clear. Split with confidence.' }),
    ).toBeInTheDocument()
    expect(within(carousel).getByText(/track shared expenses/i)).toBeInTheDocument()
    expect(
      within(carousel).getByRole('img', {
        name: /calculator and tax papers/i,
      }),
    ).toBeInTheDocument()

    fireEvent.click(within(carousel).getByRole('button', { name: /Go to slide 3:/ }))
    expectReferenceColors()
    expect(
      within(carousel).getByRole('img', { name: /travel maps, a camera/i }),
    ).toBeInTheDocument()
    expect(
      within(carousel).getByRole('heading', {
        name: 'TripMate makes it easy. Better trips, together.',
      }),
    ).toBeInTheDocument()
    expect(within(carousel).getByText(/bring your people and plans together/i)).toBeInTheDocument()

    fireEvent.click(within(carousel).getByRole('button', { name: /Go to slide 4:/ }))
    expectReferenceColors()
    expect(
      within(carousel).getByRole('img', { name: /pen making notes in a notebook/i }),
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

      expect(heading).toHaveClass('hero-carousel-heading', 'text-4xl', 'sm:text-5xl', 'lg:text-5xl')

      if (index < headlines.length - 1) {
        fireEvent.click(
          within(carousel).getByRole('button', { name: new RegExp(`Go to slide ${index + 2}:`) }),
        )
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
        fireEvent.click(
          within(carousel).getByRole('button', { name: new RegExp(`Go to slide ${index + 2}:`) }),
        )
      }
    }
  })

  it('shows a category label without unrelated theme names and keeps the copy shifted left', () => {
    renderCarousel()

    const carousel = screen.getByRole('region', { name: 'Trip inspiration' })
    const copy = within(carousel)
      .getByRole('group', { name: /1 of 4/ })
      .querySelector('.hero-carousel-copy')
    const categoryLabels = [
      'Group Trip Planner',
      'Expense Tracker',
      'Group Travel Platform',
      'Smart Itinerary Planner',
    ]

    expect(copy).toHaveClass('lg:-ml-8', 'xl:-ml-8', '2xl:-ml-24')
    expect(within(carousel).getByText(categoryLabels[0])).toBeInTheDocument()

    categoryLabels.forEach((categoryLabel, index) => {
      const categoryLabelElement = within(carousel).getByText(categoryLabel)
      expect(categoryLabelElement).toHaveClass('brand-logo')
      expect(categoryLabelElement.querySelector('svg')).not.toBeInTheDocument()

      if (index < categoryLabels.length - 1) {
        fireEvent.click(
          within(carousel).getByRole('button', { name: new RegExp(`Go to slide ${index + 2}:`) }),
        )
      }
    })
  })

  it('shows each theme photo in the shared rounded frame', () => {
    renderCarousel()

    const carousel = screen.getByRole('region', { name: 'Trip inspiration' })

    for (let index = 0; index < 4; index += 1) {
      const photo = within(carousel).getByRole('img')
      const photoWrapper = photo.parentElement

      expect(photo.tagName).toBe('IMG')
      expect(photoWrapper).toHaveClass('hero-carousel-photo')
      expect(photoWrapper).not.toHaveAttribute('style')

      if (index < 3) {
        fireEvent.click(
          within(carousel).getByRole('button', { name: new RegExp(`Go to slide ${index + 2}:`) }),
        )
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
