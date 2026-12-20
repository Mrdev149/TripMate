import { fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { authApi } from './api/auth'
import { setToken } from './auth/tokenStorage'
import App from './App'

vi.mock('./api/auth', () => ({
  authApi: {
    login: vi.fn(),
    register: vi.fn(),
    currentUser: vi.fn(),
    changePassword: vi.fn(),
  },
}))

const profile = {
  id: 8,
  fullName: 'Alex Tripper',
  email: 'alex@example.com',
  role: 'USER' as const,
  status: 'ACTIVE' as const,
}

function renderAtPath(path: string) {
  window.history.replaceState({}, '', path)
  return render(<App />)
}

describe('application routes', () => {
  beforeEach(() => {
    window.localStorage.clear()
    window.history.replaceState({}, '', '/')
    vi.clearAllMocks()
    vi.mocked(authApi.currentUser).mockResolvedValue(profile)
  })

  it('keeps the root route public and offers login and registration to logged-out visitors', () => {
    renderAtPath('/')

    expect(screen.getByRole('heading', { name: /Bring everyone along/i })).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Log in' })).toHaveLength(2)
    expect(screen.getAllByRole('button', { name: 'Sign up' })).toHaveLength(2)
    expect(window.location.pathname).toBe('/')
  })

  it('renders the public About page', () => {
    renderAtPath('/about')

    const aboutPageHeading = screen.getByRole('heading', { level: 1, name: 'About us' })
    expect(aboutPageHeading.parentElement?.parentElement).toHaveClass('about-page-banner')
    const aboutHeading = screen.getByRole('heading', { level: 2, name: 'About TripMate' })
    expect(aboutHeading.parentElement).toHaveClass('about-page-content')
    expect(screen.getByText(/plan group trips together/i)).toBeInTheDocument()
    const aboutMain = aboutPageHeading.closest('main')
    expect(aboutMain).toHaveClass('about-page')
    expect(aboutPageHeading.parentElement?.parentElement?.parentElement).toHaveClass(
      'about-page-container',
    )
    expect(screen.getByText('Our story')).toBeInTheDocument()
    expect(screen.getByText(/first brainstorm to the final itinerary/i)).toBeInTheDocument()
    expect(document.querySelector('.about-page-footer')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'TripMate' })).toHaveClass('home-navigation-brand')
    const navigation = within(screen.getByRole('navigation', { name: 'Main navigation' }))
    expect(navigation.getByRole('link', { name: 'About us' })).toHaveAttribute('href', '/about')
    expect(navigation.queryByRole('link', { name: 'Contact us' })).not.toBeInTheDocument()
    expect(navigation.getByRole('link', { name: 'Log in' })).toHaveAttribute('href', '/login')
    expect(navigation.getByRole('link', { name: 'Sign up' })).toHaveAttribute('href', '/register')
    expect(window.location.pathname).toBe('/about')
  })

  it('renders the public Contact page with placeholder copy', () => {
    renderAtPath('/contact')

    expect(screen.getByRole('heading', { name: 'Contact us' })).toBeInTheDocument()
    expect(screen.getByText(/placeholder contact page/i)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'TripMate' })).toHaveClass('home-navigation-brand')
    expect(
      within(screen.getByRole('navigation', { name: 'Main navigation' })).getByRole('link', {
        name: 'Sign up',
      }),
    ).toHaveAttribute('href', '/register')
    expect(window.location.pathname).toBe('/contact')
  })

  it('uses the homepage navbar on the invitation page', () => {
    renderAtPath('/invitations/accept')

    expect(screen.getByText(/invitation link is missing its token/i)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'TripMate' })).toHaveClass('home-navigation-brand')
    expect(
      within(screen.getByRole('navigation', { name: 'Main navigation' })).getByRole('link', {
        name: 'About us',
      }),
    ).toHaveAttribute('href', '/about')
  })

  it('keeps logged-in visitors on the root route and offers their dashboard', async () => {
    setToken('saved-session-token')
    renderAtPath('/')

    const dashboardLinks = await screen.findAllByRole('link', { name: /go to dashboard/i })

    expect(dashboardLinks).toHaveLength(2)
    expect(dashboardLinks.every((link) => link.getAttribute('href') === '/trips')).toBe(true)
    expect(screen.queryByRole('button', { name: 'Log in' })).not.toBeInTheDocument()
    expect(window.location.pathname).toBe('/')
  })

  it('returns to the homepage when signing out', async () => {
    setToken('saved-session-token')
    renderAtPath('/trips')

    const navigation = await screen.findByRole('navigation', { name: 'Main navigation' })
    expect(within(navigation).getByRole('link', { name: 'My trips' })).toHaveAttribute(
      'href',
      '/trips',
    )
    expect(screen.getByRole('link', { name: 'TripMate' })).toHaveClass('home-navigation-brand')

    const signOutButtons = await screen.findAllByRole('button', { name: 'Sign out' })
    fireEvent.click(signOutButtons[0])

    expect(window.location.pathname).toBe('/')
    expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument()
  })

  it('redirects logged-out visitors from protected trips to login', async () => {
    renderAtPath('/trips')

    expect(await screen.findByRole('heading', { name: 'Sign in to TripMate' })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument()
    expect(window.location.pathname).toBe('/login')
  })

  it('opens the embedded sign-in form when visiting the login route', () => {
    renderAtPath('/login')

    expect(screen.getByRole('heading', { name: 'Sign in to TripMate' })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'TripMate' })).toHaveClass('home-navigation-brand')
    expect(
      within(screen.getByRole('navigation', { name: 'Main navigation' })).getByRole('link', {
        name: 'About us',
      }),
    ).toHaveAttribute('href', '/about')
    expect(screen.getByRole('button', { name: 'Close authentication form' })).toBeInTheDocument()
  })

  it('opens the embedded sign-up form when visiting the registration route', () => {
    renderAtPath('/register')

    expect(screen.getByRole('heading', { name: 'Create your account' })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'TripMate' })).toHaveClass('home-navigation-brand')
    expect(screen.getByLabelText('Full name')).toBeInTheDocument()
  })

  it('keeps navigation text green after selecting a different carousel slide', async () => {
    renderAtPath('/')

    fireEvent.click(screen.getByRole('button', { name: /Go to slide 2:/ }))
    fireEvent.click(screen.getAllByRole('button', { name: 'Log in' })[0])

    expect(await screen.findByRole('heading', { name: 'Sign in to TripMate' })).toBeInTheDocument()
    expect(document.querySelector('[data-app-theme]')).not.toBeInTheDocument()
    expect(
      document
        .querySelector<HTMLElement>('.app-theme-root')
        ?.style.getPropertyValue('--hero-nav-foreground'),
    ).toBe('#075e61')
  })
})
