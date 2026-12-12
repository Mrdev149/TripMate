import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AuthContext, type AuthContextValue } from '../../auth/AuthContext'
import { AppThemeProvider } from '../../theme/AppThemeProvider'
import type { UserProfile } from '../../types/api'
import { HomePage } from './HomePage'

const profile: UserProfile = {
  id: 8,
  fullName: 'Alex Tripper',
  email: 'alex@example.com',
  role: 'USER',
  status: 'ACTIVE',
}

function renderHome({ user = null, loading = false }: { user?: UserProfile | null; loading?: boolean } = {}) {
  const authValue: AuthContextValue = {
    user,
    loading,
    login: async () => profile,
    register: async () => profile,
    logout: () => undefined,
    refreshUser: async () => profile,
  }

  return render(
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthContext.Provider value={authValue}>
        <AppThemeProvider>
          <HomePage />
        </AppThemeProvider>
      </AuthContext.Provider>
    </MemoryRouter>,
  )
}

describe('home page', () => {
  it('shows public registration actions and semantic travel content when logged out', () => {
    renderHome()

    expect(screen.getByRole('heading', { name: /plan the trip/i })).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'Log in' }).every((link) => link.getAttribute('href') === '/login')).toBe(true)
    expect(screen.getAllByRole('link', { name: 'Sign up' }).every((link) => link.getAttribute('href') === '/register')).toBe(true)
    expect(screen.getByRole('link', { name: 'Get started' })).toHaveAttribute('href', '/register')
    expect(screen.getByRole('link', { name: 'Sign up for TripMate' })).toHaveAttribute(
      'href',
      '/register',
    )
    expect(screen.getByRole('main')).toBeInTheDocument()
    expect(screen.getByRole('contentinfo')).toHaveTextContent(String(new Date().getFullYear()))
    expect(screen.getByRole('img')).toHaveAccessibleName(/tropical beach at sunrise/i)
    expect(screen.getByRole('heading', { name: 'Shape each day' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Keep costs clear' })).toBeInTheDocument()
    expect(screen.getByText(/the best part of the journey is having everyone on the same page/i)).toBeInTheDocument()
  })

  it('offers dashboard links instead of sign-in actions to logged-in visitors', () => {
    renderHome({ user: profile })

    expect(screen.getAllByRole('link', { name: 'Go to dashboard' }).every((link) => link.getAttribute('href') === '/trips')).toBe(true)
    expect(screen.getByRole('link', { name: 'Go to your trips' })).toHaveAttribute('href', '/trips')
    expect(screen.getByRole('link', { name: 'Open your dashboard' })).toHaveAttribute(
      'href',
      '/trips',
    )
    expect(screen.queryByRole('link', { name: 'Log in' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Sign up' })).not.toBeInTheDocument()
  })

  it('themes the brand, navbar action, and closing call to action while keeping the footer unchanged', () => {
    renderHome()

    const page = document.querySelector<HTMLElement>('[data-app-theme]')
    const logo = screen.getByRole('link', { name: 'TripMate' })
    const signup = screen.getAllByRole('link', { name: 'Sign up' })[0]
    const closing = screen.getByRole('heading', { name: 'Your next great trip starts here.' }).parentElement
    const closingAction = screen.getByRole('link', { name: 'Sign up for TripMate' })
    const footer = screen.getByRole('contentinfo')

    expect(page).toHaveAttribute('data-app-theme', 'beach')
    expect(page?.style.getPropertyValue('--hero-accent')).toBe('#075e61')
    expect(page?.style.getPropertyValue('--hero-cta-start')).toBe('#b7f1de')
    expect(logo).toHaveStyle({ color: 'var(--hero-nav-foreground)' })
    expect(signup).toHaveStyle({
      backgroundColor: 'var(--hero-accent)',
      color: 'var(--hero-button-text)',
    })
    expect(closing).toHaveClass('home-theme-cta')
    expect(closing).toHaveStyle({ color: 'var(--hero-cta-foreground)' })
    expect(closingAction).toHaveStyle({
      backgroundColor: 'var(--hero-cta-button-background)',
      color: 'var(--hero-cta-button-foreground)',
    })
    expect(footer).toHaveClass('bg-white', 'text-slate-500')
    expect(footer).not.toHaveClass('home-theme-footer')
    expect(signup).toHaveAttribute('href', '/register')
    expect(closingAction).toHaveAttribute('href', '/register')

    fireEvent.click(screen.getByRole('button', { name: 'Next slide' }))

    expect(page).toHaveAttribute('data-app-theme', 'mountains')
    expect(page?.style.getPropertyValue('--hero-accent')).toBe('#14594f')
    expect(page?.style.getPropertyValue('--hero-cta-start')).toBe('#d4f1de')
    expect(closing).toHaveStyle({ color: 'var(--hero-cta-foreground)' })
    expect(footer).toHaveClass('bg-white', 'text-slate-500')
    expect(signup).toHaveAttribute('href', '/register')
  })

  it('waits for session validation before showing auth actions', () => {
    renderHome({ loading: true })

    expect(screen.queryByRole('link', { name: 'Log in' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Sign up' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Get started' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Open menu' })).not.toBeInTheDocument()
  })

  it('opens and closes the mobile menu with keyboard-accessible controls', async () => {
    const user = userEvent.setup()
    renderHome()

    const openButton = screen.getByRole('button', { name: 'Open menu' })
    openButton.focus()
    await user.keyboard('{Enter}')

    const closeButton = screen.getByRole('button', { name: 'Close menu' })
    expect(closeButton).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('navigation', { name: 'Mobile navigation' })).toHaveClass('flex')

    closeButton.focus()
    await user.keyboard('{Enter}')

    expect(screen.getByRole('button', { name: 'Open menu' })).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByRole('navigation', { name: 'Mobile navigation' })).toHaveClass('hidden')
  })
})