import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider } from '../../auth/AuthProvider'
import { getToken } from '../../auth/tokenStorage'
import { AuthPage } from './AuthPage'
import { authApi } from '../../api/auth'

vi.mock('../../api/auth', () => ({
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

function CurrentPath() {
  const location = useLocation()
  return (
    <p>
      Returned to {location.pathname}
      {location.search}
    </p>
  )
}

describe('authentication flow', () => {
  beforeEach(() => {
    window.localStorage.clear()
    vi.clearAllMocks()
    vi.mocked(authApi.login).mockResolvedValue({
      accessToken: 'signed-token',
      tokenType: 'Bearer',
      expiresIn: 3600,
    })
    vi.mocked(authApi.currentUser).mockResolvedValue(profile)
  })

  it('stores the login token, loads the current role, and returns to the original page', async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
          initialEntries={['/login?returnTo=%2Finvitations%2Faccept%3Ftoken%3Dinvite-token']}
        >
          <AuthProvider>
            <Routes>
              <Route path="/login" element={<AuthPage mode="login" />} />
              <Route path="/invitations/accept" element={<CurrentPath />} />
            </Routes>
          </AuthProvider>
        </MemoryRouter>
      </QueryClientProvider>,
    )

    expect(
      within(screen.getByRole('banner')).getByRole('link', { name: 'TripMate' }),
    ).toHaveAttribute('href', '/')
    fireEvent.change(screen.getByLabelText('Email address'), {
      target: { value: 'alex@example.com' },
    })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'secure-password' } })
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))

    await screen.findByText('Returned to /invitations/accept?token=invite-token')
    expect(getToken()).toBe('signed-token')
    expect(authApi.currentUser).toHaveBeenCalledOnce()
  })

  it('places the TripMate logo in the top header on the registration page', () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
          initialEntries={['/register']}
        >
          <AuthProvider>
            <AuthPage mode="register" />
          </AuthProvider>
        </MemoryRouter>
      </QueryClientProvider>,
    )

    expect(
      within(screen.getByRole('banner')).getByRole('link', { name: 'TripMate' }),
    ).toHaveAttribute('href', '/')
    expect(screen.getByRole('heading', { name: 'Create your account' })).toBeInTheDocument()
  })
})
