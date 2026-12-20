import { act, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppThemeProvider } from './AppThemeProvider'

function renderAtPath(path: string) {
  return render(
    <MemoryRouter
      initialEntries={[path]}
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <AppThemeProvider>
        <p>Application page</p>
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
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('keeps navigation and hero text colors fixed green', () => {
    renderAtPath('/trips')

    const themeRoot = document.querySelector<HTMLElement>('.app-theme-root')
    expect(themeRoot).not.toHaveAttribute('data-app-theme')
    expect(themeRoot?.style.getPropertyValue('--hero-nav-foreground')).toBe('#075e61')
    expect(themeRoot?.style.getPropertyValue('--hero-slide-heading')).toBe('#075e61')
    expect(themeRoot?.style.getPropertyValue('--app-page-start')).toBe('')

    advance(9000)

    expect(themeRoot?.style.getPropertyValue('--hero-nav-foreground')).toBe('#075e61')
    expect(themeRoot?.style.getPropertyValue('--hero-slide-heading')).toBe('#075e61')
  })
})
