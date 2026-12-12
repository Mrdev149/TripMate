import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { HeroCarousel } from './HeroCarousel'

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

function renderCarousel() {
  return render(
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <HeroCarousel ctaHref="/register" ctaLabel="Get started" />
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
    fireEvent.click(screen.getByRole('button', { name: /Go to slide 3: Explore every street/ }))
    expect(screen.getByRole('group', { name: /3 of 4/i })).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /Go to slide 3: Explore every street/ }),
    ).toHaveAttribute('aria-pressed', 'true')

    advance(2000)
    fireEvent.click(screen.getByRole('button', { name: /Go to slide 3: Explore every street/ }))
    advance(2999)
    expect(screen.getByRole('group', { name: /3 of 4/i })).toBeInTheDocument()
    advance(1)
    expect(screen.getByRole('group', { name: /4 of 4/i })).toBeInTheDocument()
  })

  it('supports arrow buttons and touch swipes', () => {
    renderCarousel()

    fireEvent.click(screen.getByRole('button', { name: 'Next slide' }))
    expect(screen.getByRole('group', { name: /2 of 4/i })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Previous slide' }))
    expect(screen.getByRole('group', { name: /1 of 4/i })).toBeInTheDocument()

    const carousel = screen.getByRole('region', { name: 'Trip inspiration' })
    fireEvent.touchStart(carousel, { touches: [{ clientX: 240 }] })
    fireEvent.touchEnd(carousel, { changedTouches: [{ clientX: 160 }] })
    expect(screen.getByRole('group', { name: /2 of 4/i })).toBeInTheDocument()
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