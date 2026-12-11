import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, Compass, X } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { invitationsApi } from '../../api/invitations'
import { useAuth } from '../../auth/useAuth'
import { Button, Card, ErrorState, Spinner } from '../../components/ui'
import { formatDateTime } from '../../lib/dates'
import { parseApiError } from '../../lib/parseApiError'
import { toast } from 'sonner'

function errorStatus(error: unknown) {
  return typeof error === 'object' && error !== null && 'response' in error
    ? (error as { response?: { status?: number } }).response?.status
    : undefined
}

export function InvitationPage() {
  const [params] = useSearchParams()
  const token = params.get('token') ?? ''
  const { user, loading, logout } = useAuth()
  const navigate = useNavigate()
  const client = useQueryClient()
  const invitation = useQuery({
    queryKey: ['invitation-lookup', token],
    queryFn: () => invitationsApi.lookup(token),
    enabled: Boolean(token),
    retry: false,
  })
  const respond = useMutation({
    mutationFn: (action: 'accept' | 'reject') => {
      if (!invitation.data) throw new Error('Invitation details are not available.')
      return action === 'accept'
        ? invitationsApi.accept(invitation.data.tripId, token)
        : invitationsApi.reject(invitation.data.tripId, token)
    },
    onSuccess: async (result) => {
      await client.invalidateQueries({ queryKey: ['trips'] })
      await client.invalidateQueries({ queryKey: ['notifications'] })
      if (result.status === 'ACCEPTED') {
        toast.success('You joined the trip.')
        navigate(`/trips/${result.tripId}`)
      } else {
        toast.success('Invitation declined.')
        navigate('/trips')
      }
    },
    onError: (error) => toast.error(parseApiError(error).message),
  })
  const returnTo = `/invitations/accept?token=${encodeURIComponent(token)}`

  if (!token) {
    return (
      <InvitationShell>
        <ErrorState message="This invitation link is missing its token. Ask the trip owner to send a new invitation." />
      </InvitationShell>
    )
  }
  if (invitation.isLoading || loading)
    return (
      <InvitationShell>
        <Spinner label="Checking invitation" />
      </InvitationShell>
    )
  if (invitation.isError) {
    const status = errorStatus(invitation.error)
    const message =
      status === 410
        ? 'This invitation has expired. Ask the trip owner to send a new one.'
        : status === 404
          ? 'This invitation link is invalid or no longer available.'
          : parseApiError(invitation.error).message
    return (
      <InvitationShell>
        <ErrorState message={message} />
      </InvitationShell>
    )
  }
  const details = invitation.data
  if (!details)
    return (
      <InvitationShell>
        <ErrorState message="Invitation details could not be loaded." />
      </InvitationShell>
    )
  if (details.status !== 'PENDING') {
    return (
      <InvitationShell>
        <div role="status" className="rounded-xl bg-slate-100 p-4 text-sm text-slate-700">
          This invitation has already been {details.status.toLowerCase()}.
        </div>
        <Link
          className="mt-4 inline-block font-semibold text-brand"
          to={user ? '/trips' : '/login'}
        >
          {user ? 'Go to trips' : 'Sign in'}
        </Link>
      </InvitationShell>
    )
  }

  return (
    <InvitationShell>
      <p className="text-sm font-semibold uppercase tracking-wide text-brand">You’re invited</p>
      <h1 className="mt-2 text-2xl font-bold text-ink">Join a TripMate trip</h1>
      <p className="mt-3 text-sm leading-6 text-slate-600">
        This invitation is for <strong>{details.inviteeEmail}</strong> with the proposed role{' '}
        <strong>{details.proposedRole.toLowerCase()}</strong>.
      </p>
      <p className="mt-2 text-xs text-slate-500">Expires {formatDateTime(details.expiresAt)}</p>
      {user ? (
        user.email.toLowerCase() !== details.inviteeEmail.toLowerCase() ? (
          <div className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
            This link belongs to {details.inviteeEmail}. You are signed in as {user.email}; switch
            to the invited account to respond.
            <Button
              className="mt-3"
              variant="secondary"
              onClick={() => {
                logout()
                navigate(`/login?returnTo=${encodeURIComponent(returnTo)}`)
              }}
            >
              Switch accounts
            </Button>
          </div>
        ) : (
          <div className="mt-6 flex flex-wrap gap-3">
            <Button onClick={() => respond.mutate('accept')} busy={respond.isPending}>
              <Check size={16} />
              Accept invitation
            </Button>
            <Button
              variant="secondary"
              onClick={() => respond.mutate('reject')}
              busy={respond.isPending}
            >
              <X size={16} />
              Decline
            </Button>
          </div>
        )
      ) : (
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <Link
            className="rounded-xl bg-brand px-4 py-3 text-center text-sm font-semibold text-white hover:bg-brand-dark"
            to={`/login?returnTo=${encodeURIComponent(returnTo)}`}
          >
            Sign in to respond
          </Link>
          <Link
            className="rounded-xl border border-slate-200 px-4 py-3 text-center text-sm font-semibold text-ink hover:bg-slate-50"
            to={`/register?returnTo=${encodeURIComponent(returnTo)}`}
          >
            Create an account
          </Link>
        </div>
      )}
    </InvitationShell>
  )
}

function InvitationShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-soft via-white to-sky-50 px-4 py-10">
      <div className="w-full max-w-lg">
        <Link
          to="/"
          className="mb-6 flex items-center justify-center gap-2 text-xl font-bold text-ink"
        >
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-brand text-white">
            <Compass size={21} />
          </span>
          TripMate
        </Link>
        <Card className="p-6 sm:p-8">{children}</Card>
      </div>
    </main>
  )
}
