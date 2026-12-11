import { zodResolver } from '@hookform/resolvers/zod'
import { MailPlus } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useMutation } from '@tanstack/react-query'
import { z } from 'zod'
import { invitationsApi } from '../../../api/invitations'
import { Button, Card, ErrorState, SelectField, TextField } from '../../../components/ui'
import { formatDateTime } from '../../../lib/dates'
import { applyApiFieldErrors, parseApiError } from '../../../lib/parseApiError'
import type { Invitation, TripRole } from '../../../types/api'
import { toast } from 'sonner'

const inviteSchema = z.object({
  email: z.string().email('Enter a valid email address.').max(150),
  role: z.enum(['EDITOR', 'VIEWER']),
})
type InviteValues = z.infer<typeof inviteSchema>

export function InvitationsSection({ tripId, isOwner }: { tripId: number; isOwner: boolean }) {
  const [created, setCreated] = useState<Invitation | null>(null)
  const form = useForm<InviteValues>({
    resolver: zodResolver(inviteSchema),
    defaultValues: { email: '', role: 'EDITOR' },
  })
  const invite = useMutation({
    mutationFn: (values: InviteValues) =>
      invitationsApi.invite(tripId, values.email, values.role as TripRole),
    onSuccess: (response) => {
      setCreated(response)
      form.reset({ email: '', role: 'EDITOR' })
      toast.success('Invitation sent by email.')
    },
    onError: (error) => {
      const parsed = parseApiError(error)
      applyApiFieldErrors(parsed.fieldErrors, form.setError)
      toast.error(parsed.message)
    },
  })

  if (!isOwner) return <ErrorState message="Only the trip owner can invite new members." />
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Card>
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-soft text-brand">
          <MailPlus size={20} />
        </span>
        <h2 className="mt-4 text-lg font-semibold">Invite someone to the trip</h2>
        <p className="mt-1 text-sm text-slate-500">
          They’ll receive a private link to review and accept or decline. Invitations expire after
          48 hours.
        </p>
        <form
          className="mt-5 grid gap-4 sm:grid-cols-2"
          onSubmit={form.handleSubmit((values) => invite.mutate(values))}
        >
          <TextField
            label="Email address"
            type="email"
            autoComplete="email"
            {...form.register('email')}
            error={form.formState.errors.email?.message}
          />
          <SelectField label="Proposed role" {...form.register('role')}>
            <option value="EDITOR">Editor</option>
            <option value="VIEWER">Viewer</option>
          </SelectField>
          <Button type="submit" busy={invite.isPending} className="sm:col-span-2">
            Send invitation
          </Button>
        </form>
      </Card>
      {created && (
        <Card className="border-emerald-100 bg-emerald-50">
          <p role="status" className="font-semibold text-emerald-900">
            Invitation sent to {created.inviteeEmail}
          </p>
          <p className="mt-1 text-sm text-emerald-800">
            Role: {created.proposedRole.toLowerCase()} · Expires {formatDateTime(created.expiresAt)}
          </p>
        </Card>
      )}
      <p className="rounded-xl bg-slate-100 p-4 text-sm text-slate-600">
        TripMate does not currently expose a list of pending invitations; the invitation email is
        the source of the response link.
      </p>
    </div>
  )
}
