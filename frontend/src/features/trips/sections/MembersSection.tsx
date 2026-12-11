import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Mail, UserMinus } from 'lucide-react'
import { tripsApi } from '../../../api/trips'
import { Button, Card, EmptyState, ErrorState, SelectField, Skeleton } from '../../../components/ui'
import { parseApiError } from '../../../lib/parseApiError'
import { toast } from 'sonner'
import type { TripRole } from '../../../types/api'

export function MembersSection({ tripId, isOwner }: { tripId: number; isOwner: boolean }) {
  const client = useQueryClient()
  const members = useQuery({
    queryKey: ['members', tripId],
    queryFn: () => tripsApi.members(tripId),
  })
  const updateRole = useMutation({
    mutationFn: ({ userId, role }: { userId: number; role: TripRole }) =>
      tripsApi.updateMemberRole(tripId, userId, role),
    onSuccess: () => client.invalidateQueries({ queryKey: ['members', tripId] }),
    onError: (failure) => toast.error(parseApiError(failure).message),
  })
  const removeMember = useMutation({
    mutationFn: tripsApi.removeMember.bind(null, tripId),
    onSuccess: () => {
      toast.success('Member removed from the trip.')
      return client.invalidateQueries({ queryKey: ['members', tripId] })
    },
    onError: (failure) => toast.error(parseApiError(failure).message),
  })

  if (members.isLoading)
    return (
      <div className="space-y-3">
        <Skeleton className="h-24" />
        <Skeleton className="h-24" />
      </div>
    )
  if (members.isError)
    return (
      <ErrorState
        message={parseApiError(members.error).message}
        retry={() => void members.refetch()}
      />
    )
  if (members.data?.length === 0) return <EmptyState title="No members found" />

  return (
    <Card>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Trip members</h2>
          <p className="mt-1 text-sm text-slate-500">
            {members.data?.length} people are part of this plan.
          </p>
        </div>
        {isOwner && (
          <p className="text-sm text-slate-500">Manage invitations from the Invite tab.</p>
        )}
      </div>
      <ul className="divide-y divide-slate-100">
        {members.data?.map((member) => (
          <li
            key={member.userId}
            className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-soft font-semibold text-brand">
                {member.fullName.slice(0, 1).toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="truncate font-semibold">{member.fullName}</p>
                <p className="flex items-center gap-1 truncate text-sm text-slate-500">
                  <Mail size={13} />
                  {member.email}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {isOwner && member.role !== 'OWNER' ? (
                <SelectField
                  aria-label={`Role for ${member.fullName}`}
                  label="Role"
                  className="mt-0 min-w-32 py-2"
                  value={member.role}
                  disabled={updateRole.isPending}
                  onChange={(event) =>
                    updateRole.mutate({
                      userId: member.userId,
                      role: event.target.value as TripRole,
                    })
                  }
                >
                  <option value="EDITOR">Editor</option>
                  <option value="VIEWER">Viewer</option>
                </SelectField>
              ) : (
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${member.role === 'OWNER' ? 'bg-brand-soft text-brand' : 'bg-slate-100 text-slate-600'}`}
                >
                  {member.role.toLowerCase()}
                </span>
              )}
              {isOwner && member.role !== 'OWNER' && (
                <Button
                  aria-label={`Remove ${member.fullName}`}
                  variant="ghost"
                  className="px-2 text-rose-700"
                  disabled={removeMember.isPending}
                  onClick={() =>
                    window.confirm(`Remove ${member.fullName} from this trip?`) &&
                    removeMember.mutate(member.userId)
                  }
                >
                  <UserMinus size={17} />
                </Button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </Card>
  )
}
