import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { LoaderCircle } from 'lucide-react'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
  busy?: boolean
}

export function Button({
  variant = 'primary',
  busy,
  disabled,
  children,
  className = '',
  ...props
}: ButtonProps) {
  const style = {
    primary: 'bg-brand text-white hover:bg-brand-dark',
    secondary: 'border border-slate-200 bg-white text-ink hover:bg-slate-50',
    danger: 'bg-rose-600 text-white hover:bg-rose-700',
    ghost: 'text-slate-600 hover:bg-slate-100',
  }[variant]
  return (
    <button
      className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-55 ${style} ${className}`}
      disabled={disabled || busy}
      {...props}
    >
      {busy && <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  )
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <section
      className={`rounded-2xl border border-slate-100 bg-white p-5 shadow-card ${className}`}
    >
      {children}
    </section>
  )
}

export function Spinner({ label = 'Loading' }: { label?: string }) {
  return (
    <div
      role="status"
      className="flex min-h-40 items-center justify-center gap-3 text-sm text-slate-500"
    >
      <LoaderCircle aria-hidden="true" className="h-5 w-5 animate-spin text-brand" />
      <span>{label}</span>
    </div>
  )
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-xl bg-slate-100 ${className}`} />
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-10 text-center">
      <h3 className="font-semibold text-ink">{title}</h3>
      {children && <div className="mt-2 text-sm text-slate-500">{children}</div>}
    </div>
  )
}

export function ErrorState({ message, retry }: { message: string; retry?: () => void }) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-800"
    >
      <p>{message}</p>
      {retry && (
        <button className="mt-2 font-semibold underline" onClick={retry}>
          Try again
        </button>
      )}
    </div>
  )
}

export function FieldError({ children }: { children?: ReactNode }) {
  if (!children) return null
  return (
    <p role="alert" className="mt-1 text-xs font-medium text-rose-700">
      {children}
    </p>
  )
}

export function PageTitle({
  title,
  description,
  action,
}: {
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
      </div>
      {action}
    </div>
  )
}

export const TextField = forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }
>(function TextField({ label, error, id, className = '', ...props }, ref) {
  const fieldId = id ?? props.name
  return (
    <label htmlFor={fieldId} className="block text-sm font-medium text-slate-700">
      {label}
      <input
        ref={ref}
        id={fieldId}
        className={`mt-1.5 block w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-slate-400 focus:border-brand focus:ring-4 focus:ring-brand/10 ${className}`}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${fieldId}-error` : undefined}
        {...props}
      />
      {error && (
        <span id={`${fieldId}-error`} className="mt-1 block text-xs text-rose-700">
          {error}
        </span>
      )}
    </label>
  )
})

export const SelectField = forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement> & {
    label: string
    error?: string
    children: ReactNode
  }
>(function SelectField({ label, error, id, children, className = '', ...props }, ref) {
  const fieldId = id ?? props.name
  return (
    <label htmlFor={fieldId} className="block text-sm font-medium text-slate-700">
      {label}
      <select
        ref={ref}
        id={fieldId}
        className={`mt-1.5 block w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-ink outline-none focus:border-brand focus:ring-4 focus:ring-brand/10 ${className}`}
        aria-invalid={Boolean(error)}
        {...props}
      >
        {children}
      </select>
      {error && <span className="mt-1 block text-xs text-rose-700">{error}</span>}
    </label>
  )
})
