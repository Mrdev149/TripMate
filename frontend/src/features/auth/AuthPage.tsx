import { zodResolver } from '@hookform/resolvers/zod'
import { Compass, Plane } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { z } from 'zod'
import { useAuth } from '../../auth/useAuth'
import { Button, Card, FieldError, TextField } from '../../components/ui'
import { applyApiFieldErrors, parseApiError } from '../../lib/parseApiError'
import { toast } from 'sonner'

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
})
const registerSchema = z.object({
  fullName: z.string().trim().min(1, 'Full name is required').max(100),
  email: z.string().email('Enter a valid email address').max(150),
  password: z.string().min(8, 'Password must be at least 8 characters').max(72),
})

type LoginValues = z.infer<typeof loginSchema>
type RegisterValues = z.infer<typeof registerSchema>

function safeReturnTo(value: string | null | undefined) {
  return value?.startsWith('/') && !value.startsWith('//') ? value : '/trips'
}

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const isRegister = mode === 'register'
  const { login, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const locationReturn = (location.state as { from?: string } | null)?.from
  const returnTo = safeReturnTo(searchParams.get('returnTo') ?? locationReturn)
  const loginForm = useForm<LoginValues>({ resolver: zodResolver(loginSchema) })
  const registerForm = useForm<RegisterValues>({ resolver: zodResolver(registerSchema) })
  const submitForm = isRegister ? registerForm.handleSubmit(submit) : loginForm.handleSubmit(submit)

  async function submit(values: LoginValues | RegisterValues) {
    try {
      if (isRegister) {
        const registration = values as RegisterValues
        await register(registration.fullName, registration.email, registration.password)
        toast.success('Account created. Sign in to continue.')
        navigate(`/login?returnTo=${encodeURIComponent(returnTo)}`, { replace: true })
      } else {
        const credentials = values as LoginValues
        await login(credentials.email, credentials.password)
        toast.success('Welcome to TripMate.')
        navigate(returnTo, { replace: true })
      }
    } catch (error) {
      const parsed = parseApiError(error)
      if (isRegister) applyApiFieldErrors(parsed.fieldErrors, registerForm.setError)
      else applyApiFieldErrors(parsed.fieldErrors, loginForm.setError)
      toast.error(parsed.message)
    }
  }

  const expired = searchParams.get('expired') === '1'
  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-soft via-white to-sky-50">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center px-4 sm:px-6">
          <Link to="/" className="flex shrink-0 items-center gap-2 rounded-lg font-bold text-ink">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-white">
              <Compass aria-hidden="true" size={18} />
            </span>
            TripMate
          </Link>
        </div>
      </header>
      <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <Card className="p-6 sm:p-8">
            <div className="mb-6">
              <p className="text-sm font-semibold uppercase tracking-wide text-brand">
                {isRegister ? 'Start exploring' : 'Welcome back'}
              </p>
              <h1 className="mt-1 text-2xl font-bold text-ink">
                {isRegister ? 'Create your account' : 'Sign in to TripMate'}
              </h1>
              <p className="mt-2 text-sm text-slate-500">
                {isRegister
                  ? 'Plan the next great trip with your people.'
                  : 'Your shared plans are right where you left them.'}
              </p>
            </div>
            {expired && (
              <div role="status" className="mb-5 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
                Your session expired. Sign in to return to the page you were viewing.
              </div>
            )}
            <form onSubmit={submitForm} className="space-y-4" noValidate>
              {isRegister && (
                <TextField
                  label="Full name"
                  autoComplete="name"
                  {...registerForm.register('fullName')}
                  error={registerForm.formState.errors.fullName?.message}
                />
              )}
              {isRegister ? (
                <TextField
                  label="Email address"
                  type="email"
                  autoComplete="email"
                  {...registerForm.register('email')}
                  error={registerForm.formState.errors.email?.message}
                />
              ) : (
                <TextField
                  label="Email address"
                  type="email"
                  autoComplete="email"
                  {...loginForm.register('email')}
                  error={loginForm.formState.errors.email?.message}
                />
              )}
              {isRegister ? (
                <TextField
                  label="Password"
                  type="password"
                  autoComplete="new-password"
                  {...registerForm.register('password')}
                  error={registerForm.formState.errors.password?.message}
                />
              ) : (
                <TextField
                  label="Password"
                  type="password"
                  autoComplete="current-password"
                  {...loginForm.register('password')}
                  error={loginForm.formState.errors.password?.message}
                />
              )}
              {isRegister ? (
                <FieldError>{registerForm.formState.errors.root?.message}</FieldError>
              ) : (
                <FieldError>{loginForm.formState.errors.root?.message}</FieldError>
              )}
              <Button
                type="submit"
                className="w-full"
                busy={
                  isRegister ? registerForm.formState.isSubmitting : loginForm.formState.isSubmitting
                }
              >
                <Plane size={16} aria-hidden="true" />
                {isRegister ? 'Create account' : 'Sign in'}
              </Button>
            </form>
            <p className="mt-6 text-center text-sm text-slate-500">
              {isRegister ? 'Already have an account?' : 'New to TripMate?'}{' '}
              <Link
                className="font-semibold text-brand hover:underline"
                to={`/${isRegister ? 'login' : 'register'}?returnTo=${encodeURIComponent(returnTo)}`}
              >
                {isRegister ? 'Sign in' : 'Create an account'}
              </Link>
            </p>
          </Card>
          <p className="mt-5 text-center text-xs text-slate-400">
            Thoughtful trips start with a shared plan.
          </p>
        </div>
      </main>
    </div>
  )
}
