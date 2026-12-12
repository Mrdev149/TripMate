import { fireEvent, render, screen } from '@testing-library/react'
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

    expect(screen.getByRole('heading', { name: /plan the trip/i })).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'Log in' })).toHaveLength(2)
    expect(screen.getAllByRole('link', { name: 'Sign up' })).toHaveLength(2)
    expect(window.location.pathname).toBe('/')
  })

  it('keeps logged-in visitors on the root route and offers their dashboard', async () => {
    setToken('saved-session-token')
    renderAtPath('/')

    const dashboardLinks = await screen.findAllByRole('link', { name: /go to dashboard/i })

    expect(dashboardLinks).toHaveLength(2)
    expect(dashboardLinks.every((link) => link.getAttribute('href') === '/trips')).toBe(true)
    expect(screen.queryByRole('link', { name: 'Log in' })).not.toBeInTheDocument()
    expect(window.location.pathname).toBe('/')
  })

  it('redirects logged-out visitors from protected trips to login', async () => {
    renderAtPath('/trips')

    expect(await screen.findByRole('heading', { name: 'Sign in to TripMate' })).toBeInTheDocument()
    expect(window.location.pathname).toBe('/login')
  })

  it('carries the selected homepage theme into the login page', async () => {
    renderAtPath('/')

    fireEvent.click(screen.getByRole('button', { name: 'Next slide' }))
    fireEvent.click(screen.getAllByRole('link', { name: 'Log in' })[0])

    expect(await screen.findByRole('heading', { name: 'Sign in to TripMate' })).toBeInTheDocument()
    expect(document.querySelector('[data-app-theme]')).toHaveAttribute('data-app-theme', 'mountains')
    expect(document.querySelector('[data-app-theme]')?.getAttribute('style')).toContain(
      '--app-brand-rgb: 20 89 79',
    )
  })
})