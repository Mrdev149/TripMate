import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AuthContext, type AuthContextValue } from '../../auth/AuthContext'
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
        <HomePage />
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
    expect(screen.getByRole('img')).toHaveAccessibleName(/a bright day at the coast/i)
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