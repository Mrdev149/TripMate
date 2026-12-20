import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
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

function renderHome({
  user = null,
  loading = false,
}: { user?: UserProfile | null; loading?: boolean } = {}) {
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
  it('shows the About us link and removes Contact us from both navbar layouts', () => {
    renderHome()

    const mainNavigation = screen.getByRole('navigation', { name: 'Main navigation' })
    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }))
    const mobileNavigation = screen.getByRole('navigation', { name: 'Mobile navigation' })

    for (const navigation of [mainNavigation, mobileNavigation]) {
      const aboutLink = within(navigation).getByRole('link', { name: 'About us' })

      expect(aboutLink).toHaveAttribute('href', '/about')
      expect(aboutLink).toHaveClass('home-navigation-link')
      expect(aboutLink).toHaveClass('font-semibold')
      expect(aboutLink).toHaveStyle({ color: 'var(--hero-nav-foreground)' })
      expect(within(navigation).queryByRole('link', { name: 'Contact us' })).not.toBeInTheDocument()
    }
  })

  it('shows public registration actions and semantic travel content when logged out', () => {
    renderHome()

    expect(screen.getByRole('heading', { name: /Bring everyone along/i })).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Log in' })).toHaveLength(2)
    expect(screen.getAllByRole('button', { name: 'Sign up' })).toHaveLength(2)
    expect(screen.getByRole('button', { name: 'Get started' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sign up for TripMate' })).toBeInTheDocument()
    expect(screen.getByRole('main')).toBeInTheDocument()
    expect(screen.getByRole('contentinfo')).toHaveTextContent(String(new Date().getFullYear()))
    expect(screen.getByRole('region', { name: 'Trip inspiration' })).toHaveClass('min-h-screen')
    expect(
      screen.getByRole('region', { name: 'Everything for the trip, all together' }),
    ).toHaveClass('pt-20', 'sm:pt-24')
    expect(screen.getByRole('img')).toHaveAccessibleName(
      /friends sitting together with their arms around one another/i,
    )
    expect(screen.getByRole('heading', { name: 'Shape each day' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Keep costs clear' })).toBeInTheDocument()
    expect(
      screen.getByText(/the best part of the journey is having everyone on the same page/i),
    ).toBeInTheDocument()
  })

  it('opens the sign-in form in the hero and returns focus to the trigger when closed', async () => {
    const user = userEvent.setup()
    renderHome()

    const loginButton = screen.getAllByRole('button', { name: 'Log in' })[0]
    await user.click(loginButton)

    expect(await screen.findByRole('heading', { name: 'Sign in to TripMate' })).toBeInTheDocument()
    expect(screen.getByLabelText('Email address')).toHaveFocus()
    expect(screen.queryByRole('button', { name: 'Previous slide' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Next slide' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Go to slide/ })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Close authentication form' }))

    expect(loginButton).toHaveFocus()
    expect(screen.queryByRole('heading', { name: 'Sign in to TripMate' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Previous slide' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Next slide' })).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /Go to slide/ })).toHaveLength(4)
  })

  it('opens sign-up from the navbar and switches to sign-in without leaving the hero', async () => {
    const user = userEvent.setup()
    renderHome()

    await user.click(screen.getAllByRole('button', { name: 'Sign up' })[0])

    expect(await screen.findByRole('heading', { name: 'Create your account' })).toBeInTheDocument()
    expect(screen.getByLabelText('Full name')).toHaveFocus()
    await user.click(screen.getByRole('link', { name: 'Log in' }))

    expect(await screen.findByRole('heading', { name: 'Sign in to TripMate' })).toBeInTheDocument()
    expect(window.location.pathname).toBe('/')
    expect(screen.getByLabelText('Email address')).toHaveFocus()
  })

  it('opens sign-up from the hero call to action', async () => {
    const user = userEvent.setup()
    renderHome()

    await user.click(screen.getByRole('button', { name: 'Get started' }))

    expect(await screen.findByRole('heading', { name: 'Create your account' })).toBeInTheDocument()
  })

  it('offers dashboard links instead of sign-in actions to logged-in visitors', () => {
    renderHome({ user: profile })

    expect(
      screen
        .getAllByRole('link', { name: 'Go to dashboard' })
        .every((link) => link.getAttribute('href') === '/trips'),
    ).toBe(true)
    expect(screen.getByRole('link', { name: 'Go to your trips' })).toHaveAttribute('href', '/trips')
    expect(screen.getByRole('link', { name: 'Open your dashboard' })).toHaveAttribute(
      'href',
      '/trips',
    )
    expect(screen.queryByRole('button', { name: 'Log in' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Sign up' })).not.toBeInTheDocument()
  })

  it('keeps backgrounds fixed, navigation green, and hero headlines green', () => {
    renderHome()

    const page = document.querySelector<HTMLElement>('.app-theme-root')
    const carousel = screen.getByRole('region', { name: 'Trip inspiration' })
    const navigation = screen.getByRole('banner')
    const logo = screen.getByRole('link', { name: 'TripMate' })
    const mainNavigation = screen.getByRole('navigation', { name: 'Main navigation' })
    const signup = screen.getAllByRole('button', { name: 'Sign up' })[0]
    const loginButtons = screen.getAllByRole('button', { name: 'Log in' })
    const mobileMenuToggle = screen.getByRole('button', { name: 'Open menu' })
    const logoMark = logo.querySelector('span')
    const closing = screen.getByRole('heading', {
      name: 'Your next great trip starts here.',
    }).parentElement
    const closingAction = screen.getByRole('button', { name: 'Sign up for TripMate' })
    const footer = screen.getByRole('contentinfo')

    expect(page).not.toHaveAttribute('data-app-theme')
    expect(page?.style.getPropertyValue('--app-page-start')).toBe('')
    expect(page?.style.getPropertyValue('--hero-nav-foreground')).toBe('#075e61')
    expect(page?.style.getPropertyValue('--hero-slide-heading')).toBe('#075e61')
    expect(page?.style.getPropertyValue('--hero-slide-accent')).toBe('#075e61')
    expect(page?.style.getPropertyValue('--hero-slide-supporting')).toBe('#475569')
    expect(carousel.style.getPropertyValue('--hero-bg-start')).toBe('')
    expect(navigation).toHaveClass('home-theme-navigation', 'sticky', '-mb-16', 'border-b-0')
    expect(navigation).not.toHaveClass('app-theme-header')
    expect(logo).toHaveClass('home-navigation-brand')
    expect(mainNavigation).toHaveClass('home-navigation-actions')
    expect(logo).toHaveStyle({ color: 'var(--hero-nav-foreground)' })
    expect(logoMark).toHaveStyle({ color: 'var(--hero-nav-foreground)' })
    expect(mobileMenuToggle).toHaveStyle({ color: 'var(--hero-nav-foreground)' })
    expect(loginButtons.length).toBeGreaterThan(0)
    expect(
      loginButtons.every((button) => button.style.color === 'var(--hero-nav-foreground)'),
    ).toBe(true)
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
    expect(footer).toHaveClass('home-page-footer', 'text-slate-500')
    expect(footer).not.toHaveClass('bg-white')
    expect(signup).toHaveStyle({ backgroundColor: 'var(--hero-accent)' })

    fireEvent.click(screen.getByRole('button', { name: /Go to slide 2:/ }))

    expect(page).not.toHaveAttribute('data-app-theme')
    expect(page?.style.getPropertyValue('--hero-nav-foreground')).toBe('#075e61')
    expect(page?.style.getPropertyValue('--hero-slide-heading')).toBe('#075e61')
    expect(closing).toHaveStyle({ color: 'var(--hero-cta-foreground)' })
    expect(footer).toHaveClass('home-page-footer', 'text-slate-500')
    expect(signup).toHaveStyle({ backgroundColor: 'var(--hero-accent)' })

    fireEvent.click(screen.getByRole('button', { name: /Go to slide 3:/ }))

    expect(page).not.toHaveAttribute('data-app-theme')
    expect(page?.style.getPropertyValue('--hero-nav-foreground')).toBe('#075e61')

    fireEvent.click(screen.getByRole('button', { name: /Go to slide 4:/ }))

    expect(page).not.toHaveAttribute('data-app-theme')
    expect(page?.style.getPropertyValue('--hero-nav-foreground')).toBe('#075e61')
  })

  it('waits for session validation before showing auth actions', () => {
    renderHome({ loading: true })

    expect(screen.queryByRole('button', { name: 'Log in' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Sign up' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Get started' })).not.toBeInTheDocument()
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

    expect(screen.getByRole('button', { name: 'Open menu' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
    expect(screen.getByRole('navigation', { name: 'Mobile navigation' })).toHaveClass('hidden')
  })

  it('restores focus to a mobile auth trigger when the form closes', async () => {
    const user = userEvent.setup()
    renderHome()

    await user.click(screen.getByRole('button', { name: 'Open menu' }))

    const mobileNavigation = screen.getByRole('navigation', { name: 'Mobile navigation' })
    const loginButton = within(mobileNavigation).getByRole('button', { name: 'Log in' })
    await user.click(loginButton)

    expect(await screen.findByRole('heading', { name: 'Sign in to TripMate' })).toBeInTheDocument()
    await waitFor(() => expect(mobileNavigation).toHaveClass('hidden'))
    await user.click(screen.getByRole('button', { name: 'Close authentication form' }))

    await waitFor(() => expect(mobileNavigation).toHaveClass('flex'))
    expect(loginButton).toHaveFocus()
  })
})
