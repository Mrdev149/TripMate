import { zodResolver } from '@hookform/resolvers/zod'
import { KeyRound, UserRound } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { authApi } from '../../api/auth'
import { useAuth } from '../../auth/useAuth'
import { Button, Card, PageTitle, TextField } from '../../components/ui'
import { applyApiFieldErrors, parseApiError } from '../../lib/parseApiError'
import { toast } from 'sonner'

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password.'),
    newPassword: z.string().min(8, 'Use at least 8 characters.').max(72),
    confirmPassword: z.string().min(1, 'Confirm your new password.'),
  })
  .refine((value) => value.newPassword === value.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match.',
  })

type PasswordValues = z.infer<typeof changePasswordSchema>

export function AccountSettingsPage() {
  const { user } = useAuth()
  const form = useForm<PasswordValues>({ resolver: zodResolver(changePasswordSchema) })
  const submit = form.handleSubmit(async (values) => {
    try {
      await authApi.changePassword(values.currentPassword, values.newPassword)
      form.reset()
      toast.success('Password changed.')
    } catch (error) {
      const parsed = parseApiError(error)
      applyApiFieldErrors(parsed.fieldErrors, form.setError)
      toast.error(parsed.message)
    }
  })

  return (
    <>
      <PageTitle
        title="Account settings"
        description="Manage your TripMate profile and sign-in details."
      />
      <div className="grid max-w-4xl gap-5 lg:grid-cols-2">
        <Card>
          <div className="mb-4 flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-soft text-brand">
              <UserRound size={19} />
            </span>
            <div>
              <h2 className="font-semibold">Profile</h2>
              <p className="text-xs text-slate-500">Account details</p>
            </div>
          </div>
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-slate-500">Full name</dt>
              <dd className="font-medium">{user?.fullName}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Email</dt>
              <dd className="font-medium">{user?.email}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Account role</dt>
              <dd className="font-medium">{user?.role}</dd>
            </div>
          </dl>
        </Card>
        <Card>
          <div className="mb-4 flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-soft text-brand">
              <KeyRound size={19} />
            </span>
            <div>
              <h2 className="font-semibold">Change password</h2>
              <p className="text-xs text-slate-500">
                Choose a new password you haven’t used before.
              </p>
            </div>
          </div>
          <form onSubmit={submit} className="space-y-4">
            <TextField
              label="Current password"
              type="password"
              autoComplete="current-password"
              {...form.register('currentPassword')}
              error={form.formState.errors.currentPassword?.message}
            />
            <TextField
              label="New password"
              type="password"
              autoComplete="new-password"
              {...form.register('newPassword')}
              error={form.formState.errors.newPassword?.message}
            />
            <TextField
              label="Confirm new password"
              type="password"
              autoComplete="new-password"
              {...form.register('confirmPassword')}
              error={form.formState.errors.confirmPassword?.message}
            />
            <Button type="submit" busy={form.formState.isSubmitting}>
              Update password
            </Button>
          </form>
          <p className="mt-4 text-xs leading-5 text-amber-800">
            The backend currently permits `/auth/change-password` under its broad public `/auth/**`
            rule. This page sends the bearer token, but the route should be secured server-side.
          </p>
        </Card>
      </div>
    </>
  )
}
