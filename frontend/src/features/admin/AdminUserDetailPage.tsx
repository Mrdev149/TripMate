import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, KeyRound, Save, ShieldCheck, Trash2 } from 'lucide-react'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { z } from 'zod'
import { adminApi, type AdminUserInput } from '../../api/admin'
import {
  Button,
  Card,
  ErrorState,
  PageTitle,
  SelectField,
  Skeleton,
  TextField,
} from '../../components/ui'
import { applyApiFieldErrors, parseApiError } from '../../lib/parseApiError'
import { toast } from 'sonner'
import type { AccountStatus } from '../../types/api'

const profileSchema = z.object({
  fullName: z.string().trim().min(1).max(100),
  email: z.string().email().max(150),
})
const resetSchema = z.object({ newPassword: z.string().min(8).max(72) })
type ProfileValues = z.infer<typeof profileSchema>
type ResetValues = z.infer<typeof resetSchema>

export function AdminUserDetailPage() {
  const id = Number(useParams().id)
  const navigate = useNavigate()
  const client = useQueryClient()
  const user = useQuery({
    queryKey: ['admin-user', id],
    queryFn: () => adminApi.getUser(id),
    enabled: Number.isFinite(id),
  })
  const profileForm = useForm<ProfileValues>({ resolver: zodResolver(profileSchema) })
  const resetForm = useForm<ResetValues>({ resolver: zodResolver(resetSchema) })
  useEffect(() => {
    if (user.data) profileForm.reset({ fullName: user.data.fullName, email: user.data.email })
  }, [user.data, profileForm])
  const invalidate = async () => {
    await client.invalidateQueries({ queryKey: ['admin-users'] })
    await client.invalidateQueries({ queryKey: ['admin-user', id] })
  }
  const update = useMutation({
    mutationFn: (values: AdminUserInput) => adminApi.updateUser(id, values),
    onSuccess: async () => {
      await invalidate()
      toast.success('User profile updated.')
    },
    onError: (error) => {
      const parsed = parseApiError(error)
      applyApiFieldErrors(parsed.fieldErrors, profileForm.setError)
      toast.error(parsed.message)
    },
  })
  const setStatus = useMutation({
    mutationFn: (status: AccountStatus) => adminApi.updateStatus(id, status),
    onSuccess: async () => {
      await invalidate()
      toast.success('Account status updated.')
    },
    onError: (error) => {
      const parsed = parseApiError(error)
      applyApiFieldErrors(parsed.fieldErrors, resetForm.setError)
      toast.error(parsed.message)
    },
  })
  const resetPassword = useMutation({
    mutationFn: (values: ResetValues) => adminApi.resetPassword(id, values.newPassword),
    onSuccess: () => {
      resetForm.reset()
      toast.success('Password reset.')
    },
    onError: (error) => toast.error(parseApiError(error).message),
  })
  const remove = useMutation({
    mutationFn: () => adminApi.remove(id),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ['admin-users'] })
      toast.success('User deleted.')
      navigate('/admin/users')
    },
    onError: (error) => toast.error(parseApiError(error).message),
  })

  if (user.isLoading)
    return (
      <>
        <Skeleton className="mb-5 h-16" />
        <Skeleton className="h-64" />
      </>
    )
  if (user.isError || !user.data)
    return (
      <ErrorState message={parseApiError(user.error).message} retry={() => void user.refetch()} />
    )
  return (
    <>
      <Link
        to="/admin/users"
        className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline"
      >
        <ArrowLeft size={16} />
        All users
      </Link>
      <PageTitle
        title={user.data.fullName}
        description={`${user.data.email} · ${user.data.role}`}
      />
      <div className="grid max-w-5xl gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 flex items-center gap-2 font-semibold">
            <ShieldCheck size={18} />
            Account status
          </h2>
          <p className="mb-3 text-sm text-slate-500">
            Current status: <strong>{user.data.status}</strong>
          </p>
          <SelectField
            label="Set account status"
            value={user.data.status}
            disabled={setStatus.isPending || user.data.role === 'ADMIN'}
            onChange={(event) => setStatus.mutate(event.target.value as AccountStatus)}
          >
            <option value="ACTIVE">Active</option>
            <option value="DISABLED">Disabled</option>
          </SelectField>
          <p className="mt-3 text-xs text-slate-500">
            Backend does not allow deactivating an administrator account.
          </p>
        </Card>
        <Card>
          <h2 className="mb-4 flex items-center gap-2 font-semibold">
            <Save size={18} />
            Edit user
          </h2>
          <form
            className="space-y-4"
            onSubmit={profileForm.handleSubmit((values) => update.mutate(values))}
          >
            <TextField
              label="Full name"
              {...profileForm.register('fullName')}
              error={profileForm.formState.errors.fullName?.message}
            />
            <TextField
              label="Email"
              type="email"
              {...profileForm.register('email')}
              error={profileForm.formState.errors.email?.message}
            />
            <Button type="submit" busy={update.isPending}>
              Save profile
            </Button>
          </form>
        </Card>
        <Card>
          <h2 className="mb-4 flex items-center gap-2 font-semibold">
            <KeyRound size={18} />
            Reset password
          </h2>
          <form
            className="space-y-4"
            onSubmit={resetForm.handleSubmit((values) => resetPassword.mutate(values))}
          >
            <TextField
              label="Temporary password"
              type="password"
              autoComplete="new-password"
              {...resetForm.register('newPassword')}
              error={resetForm.formState.errors.newPassword?.message}
            />
            <Button type="submit" busy={resetPassword.isPending}>
              Reset password
            </Button>
          </form>
        </Card>
        <Card className="border-rose-100">
          <h2 className="font-semibold text-rose-800">Delete account</h2>
          <p className="mt-1 text-sm text-slate-500">
            This action can’t be undone. Administrator accounts cannot be deleted through this API.
          </p>
          <Button
            className="mt-4"
            variant="danger"
            disabled={user.data.role === 'ADMIN'}
            busy={remove.isPending}
            onClick={() =>
              window.confirm(`Permanently delete ${user.data.fullName}?`) && remove.mutate()
            }
          >
            <Trash2 size={16} />
            Delete user
          </Button>
        </Card>
      </div>
    </>
  )
}
