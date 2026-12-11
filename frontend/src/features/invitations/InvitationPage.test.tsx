import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider } from '../../auth/AuthProvider'
import { setToken } from '../../auth/tokenStorage'
import { authApi } from '../../api/auth'
import { invitationsApi } from '../../api/invitations'
import { InvitationPage } from './InvitationPage'

vi.mock('../../api/auth', () => ({
  authApi: {
    login: vi.fn(),
    register: vi.fn(),
    currentUser: vi.fn(),
    changePassword: vi.fn(),
  },
}))

vi.mock('../../api/invitations', () => ({
  invitationsApi: {
    lookup: vi.fn(),
    invite: vi.fn(),
    accept: vi.fn(),
    reject: vi.fn(),
  },
}))

describe('invitation accept landing page', () => {
  beforeEach(() => {
    window.localStorage.clear()
    vi.clearAllMocks()
    setToken('test-token')
    vi.mocked(authApi.currentUser).mockResolvedValue({
      id: 12,
      fullName: 'Invited Member',
      email: 'guest@example.com',
      role: 'USER',
      status: 'ACTIVE',
    })
    vi.mocked(invitationsApi.lookup).mockResolvedValue({
      invitationId: 7,
      tripId: 42,
      inviteeEmail: 'guest@example.com',
      proposedRole: 'EDITOR',
      status: 'PENDING',
      expiresAt: '2027-01-01T10:00:00',
    })
    vi.mocked(invitationsApi.accept).mockResolvedValue({
      invitationId: 7,
      tripId: 42,
      inviteeEmail: 'guest@example.com',
      proposedRole: 'EDITOR',
      status: 'ACCEPTED',
      expiresAt: '2027-01-01T10:00:00',
    })
  })

  it('looks up the email token and accepts for the signed-in invitee using the resolved trip ID', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    render(
      <QueryClientProvider client={client}>
        <MemoryRouter
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
          initialEntries={['/invitations/accept?token=raw-invitation-token']}
        >
          <AuthProvider>
            <InvitationPage />
          </AuthProvider>
        </MemoryRouter>
      </QueryClientProvider>,
    )

    await screen.findByText(/guest@example.com/)
    fireEvent.click(screen.getByRole('button', { name: /accept invitation/i }))

    await waitFor(() =>
      expect(invitationsApi.accept).toHaveBeenCalledWith(42, 'raw-invitation-token'),
    )
    expect(invitationsApi.lookup).toHaveBeenCalledWith('raw-invitation-token')
  })
})
