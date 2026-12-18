import { act, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { heroThemeNames } from '../features/home/heroTheme'
import { AppThemeProvider } from './AppThemeProvider'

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

function renderAtPath(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AppThemeProvider>
        <p>Theme-aware application page</p>
      </AppThemeProvider>
    </MemoryRouter>,
  )
}

function advance(milliseconds: number) {
  act(() => {
    vi.advanceTimersByTime(milliseconds)
  })
}

describe('application theme provider', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    setReducedMotion(false)
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('rotates the shared palette and matching decorative artwork every three seconds off the homepage', () => {
    renderAtPath('/trips')

    expect(document.querySelector('[data-app-theme]')).toHaveAttribute('data-app-theme', 'city')
    expect(document.querySelector('[data-app-theme-artwork]')).toHaveAttribute(
      'data-app-theme-artwork',
      'city',
    )

    advance(2999)
    expect(document.querySelector('[data-app-theme]')).toHaveAttribute('data-app-theme', 'city')
    advance(1)

    expect(document.querySelector('[data-app-theme]')).toHaveAttribute('data-app-theme', 'beach')
    expect(document.querySelector('[data-app-theme-artwork]')).toHaveAttribute(
      'data-app-theme-artwork',
      'beach',
    )
  })

  it('leaves timed theme changes on the homepage to its carousel', () => {
    renderAtPath('/')

    expect(document.querySelector('[data-app-theme-artwork]')).not.toBeInTheDocument()
    advance(6000)

    expect(document.querySelector('[data-app-theme]')).toHaveAttribute('data-app-theme', 'countryside')
  })

  it.each(['/login', '/register'])('keeps the active theme stable on %s', (path) => {
    renderAtPath(path)

    advance(3000)

    expect(document.querySelector('[data-app-theme]')).toHaveAttribute('data-app-theme', 'city')
  })

  it('keeps the active theme stable when reduced motion is requested', () => {
    setReducedMotion(true)
    renderAtPath('/settings')

    advance(9000)

    expect(document.querySelector('[data-app-theme]')).toHaveAttribute(
      'data-app-theme',
      heroThemeNames[0],
    )
    expect(document.querySelector('[data-app-theme-artwork]')).toHaveAttribute(
      'data-app-theme-artwork',
      heroThemeNames[0],
    )
  })
})