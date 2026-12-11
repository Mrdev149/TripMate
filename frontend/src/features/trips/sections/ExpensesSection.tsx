import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowDownLeft, ArrowUpRight, CircleDollarSign, Equal, Wallet } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { z } from 'zod'
import { financeApi, type ExpenseInput } from '../../../api/finance'
import { tripsApi } from '../../../api/trips'
import { useAuth } from '../../../auth/useAuth'
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  SelectField,
  Skeleton,
  TextField,
} from '../../../components/ui'
import {
  formatCurrency,
  minorUnitsToAmount,
  parseAmountToMinorUnits,
  splitEqually,
  validateExpenseShares,
} from '../../../lib/money'
import { todayAsInput } from '../../../lib/dates'
import { applyApiFieldErrors, parseApiError } from '../../../lib/parseApiError'
import type { MemberBalance, TripMember } from '../../../types/api'
import { toast } from 'sonner'

const expenseSchema = z.object({
  title: z.string().trim().min(1, 'Expense title is required.').max(150),
  description: z.string().max(1000),
  category: z.enum(['ACCOMMODATION', 'TRANSPORT', 'FOOD', 'ACTIVITIES', 'SHOPPING', 'OTHER']),
  amount: z
    .string()
    .regex(/^\d{1,10}(?:\.\d{1,2})?$/, 'Enter an amount with up to 2 decimal places.'),
  expenseDate: z.string().min(1, 'Choose the expense date.'),
})

type ExpenseFormValues = z.infer<typeof expenseSchema>

function simplifyBalances(balances: MemberBalance[]) {
  const debtors = balances
    .filter((member) => member.netBalance < 0)
    .map((member) => ({ ...member, remaining: Math.round(Math.abs(member.netBalance) * 100) }))
  const creditors = balances
    .filter((member) => member.netBalance > 0)
    .map((member) => ({ ...member, remaining: Math.round(member.netBalance * 100) }))
  const transfers: { from: string; to: string; amount: number }[] = []
  let debtorIndex = 0
  let creditorIndex = 0
  while (debtorIndex < debtors.length && creditorIndex < creditors.length) {
    const amount = Math.min(debtors[debtorIndex].remaining, creditors[creditorIndex].remaining)
    if (amount > 0) {
      transfers.push({
        from: debtors[debtorIndex].fullName,
        to: creditors[creditorIndex].fullName,
        amount,
      })
    }
    debtors[debtorIndex].remaining -= amount
    creditors[creditorIndex].remaining -= amount
    if (debtors[debtorIndex].remaining === 0) debtorIndex += 1
    if (creditors[creditorIndex].remaining === 0) creditorIndex += 1
  }
  return transfers
}

function ExpenseForm({
  tripId,
  members,
  onCreated,
}: {
  tripId: number
  members: TripMember[]
  onCreated: () => void
}) {
  const { user } = useAuth()
  const client = useQueryClient()
  const [selectedIds, setSelectedIds] = useState<number[]>([])
  const [shareValues, setShareValues] = useState<Record<number, string>>({})
  const form = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      title: '',
      description: '',
      category: 'FOOD',
      amount: '',
      expenseDate: todayAsInput(),
    },
  })
  const totalMinor = parseAmountToMinorUnits(form.watch('amount') ?? '')
  const allocatedMinor = selectedIds.reduce(
    (sum, id) => sum + (parseAmountToMinorUnits(shareValues[id] ?? '') ?? 0),
    0,
  )
  const remaining = (totalMinor ?? 0) - allocatedMinor
  const createExpense = useMutation({
    mutationFn: (input: ExpenseInput) => financeApi.createExpense(tripId, input),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ['balances', tripId] })
      toast.success('Expense added and balances updated.')
      form.reset({
        title: '',
        description: '',
        category: 'FOOD',
        amount: '',
        expenseDate: todayAsInput(),
      })
      setSelectedIds([])
      setShareValues({})
      onCreated()
    },
    onError: (error) => {
      const parsed = parseApiError(error)
      applyApiFieldErrors(parsed.fieldErrors, form.setError)
      toast.error(parsed.message)
    },
  })

  function toggleMember(id: number, checked: boolean) {
    setSelectedIds((ids) => (checked ? [...ids, id] : ids.filter((memberId) => memberId !== id)))
    if (!checked)
      setShareValues((values) => {
        const next = { ...values }
        delete next[id]
        return next
      })
  }

  const splitEvenly = () => {
    if (!totalMinor || selectedIds.length === 0) return
    const result = splitEqually(totalMinor, selectedIds)
    setShareValues(
      Object.fromEntries(
        Object.entries(result).map(([id, amount]) => [id, (amount / 100).toFixed(2)]),
      ),
    )
  }

  const submit = form.handleSubmit((values) => {
    const amountMinor = parseAmountToMinorUnits(values.amount)
    if (amountMinor === null || amountMinor <= 0) {
      form.setError('amount', { message: 'Enter an amount greater than zero.' })
      return
    }
    const splits = selectedIds.map((userId) => ({
      userId,
      amountMinorUnits: parseAmountToMinorUnits(shareValues[userId] ?? '') ?? -1,
    }))
    const sharesError = validateExpenseShares(amountMinor, splits)
    if (sharesError) {
      toast.error(sharesError)
      return
    }
    createExpense.mutate({
      ...values,
      amount: minorUnitsToAmount(amountMinor),
      splits: splits.map(({ userId, amountMinorUnits }) => ({
        userId,
        shareAmount: minorUnitsToAmount(amountMinorUnits),
      })),
    })
  })

  return (
    <Card>
      <div className="mb-4 flex items-start gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-soft text-brand">
          <CircleDollarSign size={19} />
        </span>
        <div>
          <h3 className="font-semibold">Add an expense</h3>
          <p className="text-sm text-slate-500">Paid by you, split among trip members.</p>
        </div>
      </div>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Expense title"
            placeholder="Dinner at the harbor"
            {...form.register('title')}
            error={form.formState.errors.title?.message}
          />
          <SelectField label="Category" {...form.register('category')}>
            <option value="ACCOMMODATION">Accommodation</option>
            <option value="TRANSPORT">Transport</option>
            <option value="FOOD">Food</option>
            <option value="ACTIVITIES">Activities</option>
            <option value="SHOPPING">Shopping</option>
            <option value="OTHER">Other</option>
          </SelectField>
          <TextField
            label="Amount (USD)"
            type="number"
            min="0.01"
            step="0.01"
            inputMode="decimal"
            {...form.register('amount')}
            error={form.formState.errors.amount?.message}
          />
          <TextField
            label="Date"
            type="date"
            {...form.register('expenseDate')}
            error={form.formState.errors.expenseDate?.message}
          />
          <TextField
            label="Description (optional)"
            className="sm:col-span-2"
            {...form.register('description')}
            error={form.formState.errors.description?.message}
          />
        </div>
        <fieldset>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <legend className="text-sm font-semibold">Member shares</legend>
            <Button
              type="button"
              variant="secondary"
              className="min-h-9 px-3 py-1.5"
              onClick={splitEvenly}
              disabled={!selectedIds.length || !totalMinor}
            >
              <Equal size={15} />
              Split equally
            </Button>
          </div>
          <div className="space-y-2">
            {members.map((member) => {
              const checked = selectedIds.includes(member.userId)
              return (
                <div
                  key={member.userId}
                  className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-100 p-3"
                >
                  <label className="flex min-w-0 flex-1 items-center gap-3 text-sm">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(event) => toggleMember(member.userId, event.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-brand focus:ring-brand"
                    />
                    <span className="truncate font-medium">
                      {member.fullName}
                      {member.userId === user?.id ? ' (you)' : ''}
                    </span>
                  </label>
                  {checked && (
                    <label className="flex items-center gap-2 text-sm text-slate-500">
                      <span className="sr-only">Share for {member.fullName}</span>
                      <span>$</span>
                      <input
                        aria-label={`Share for ${member.fullName}`}
                        type="number"
                        min="0"
                        step="0.01"
                        value={shareValues[member.userId] ?? ''}
                        onChange={(event) =>
                          setShareValues((values) => ({
                            ...values,
                            [member.userId]: event.target.value,
                          }))
                        }
                        className="w-28 rounded-lg border border-slate-200 px-2.5 py-2 text-right text-ink focus:border-brand focus:outline-none"
                      />
                    </label>
                  )}
                </div>
              )
            })}
          </div>
          <p
            aria-live="polite"
            className={`mt-2 text-sm font-medium ${remaining === 0 && selectedIds.length ? 'text-emerald-700' : remaining < 0 ? 'text-rose-700' : 'text-slate-500'}`}
          >
            Remaining to allocate: {formatCurrency(minorUnitsToAmount(remaining))}
          </p>
        </fieldset>
        <Button type="submit" busy={createExpense.isPending}>
          Save expense
        </Button>
      </form>
    </Card>
  )
}

function SettlementForm({
  tripId,
  members,
  suggestions,
}: {
  tripId: number
  members: TripMember[]
  suggestions: ReturnType<typeof simplifyBalances>
}) {
  const client = useQueryClient()
  const { user } = useAuth()
  const [payeeId, setPayeeId] = useState('')
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const sendPayment = useMutation({
    mutationFn: () => {
      const amountMinor = parseAmountToMinorUnits(amount)
      if (!payeeId || amountMinor === null || amountMinor <= 0)
        throw new Error('Choose a receiver and enter a valid payment amount.')
      return financeApi.createSettlement(tripId, {
        payeeId: Number(payeeId),
        amount: minorUnitsToAmount(amountMinor),
        note,
      })
    },
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ['balances', tripId] })
      toast.success('Settlement recorded; balances refreshed.')
      setAmount('')
      setNote('')
    },
    onError: (error) => toast.error(parseApiError(error).message),
  })
  const incomingSuggestion = suggestions.find((item) => item.from === user?.fullName)
  const receivers = members.filter((member) => member.userId !== user?.id)
  return (
    <Card>
      <div className="mb-4 flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-700">
          <Wallet size={19} />
        </span>
        <div>
          <h3 className="font-semibold">Record a settlement</h3>
          <p className="text-sm text-slate-500">A payment sent by you to another trip member.</p>
        </div>
      </div>
      {incomingSuggestion && (
        <button
          className="mb-4 rounded-lg bg-brand-soft px-3 py-2 text-left text-sm text-brand hover:bg-blue-100"
          onClick={() => {
            setPayeeId(
              String(
                members.find((member) => member.fullName === incomingSuggestion.to)?.userId ?? '',
              ),
            )
            setAmount((incomingSuggestion.amount / 100).toFixed(2))
          }}
        >
          Suggested: pay {incomingSuggestion.to} {formatCurrency(incomingSuggestion.amount / 100)}
        </button>
      )}
      <p className="mb-3 text-xs text-slate-500">
        Payment date is recorded automatically; custom dates and settlement history are not exposed
        by the API.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label="Receiver"
          value={payeeId}
          onChange={(event) => setPayeeId(event.target.value)}
        >
          <option value="">Choose a member</option>
          {receivers.map((member) => (
            <option key={member.userId} value={member.userId}>
              {member.fullName}
            </option>
          ))}
        </SelectField>
        <TextField
          label="Amount (USD)"
          type="number"
          min="0.01"
          step="0.01"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
        />
        <TextField
          label="Note (optional)"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          className="sm:col-span-2"
        />
      </div>
      <Button className="mt-4" onClick={() => sendPayment.mutate()} busy={sendPayment.isPending}>
        Record payment
      </Button>
    </Card>
  )
}

export function ExpensesSection({ tripId }: { tripId: number }) {
  const members = useQuery({
    queryKey: ['members', tripId],
    queryFn: () => tripsApi.members(tripId),
  })
  const balances = useQuery({
    queryKey: ['balances', tripId],
    queryFn: () => financeApi.balances(tripId),
  })
  const suggestions = useMemo(() => simplifyBalances(balances.data ?? []), [balances.data])
  const [showExpenseForm, setShowExpenseForm] = useState(false)
  if (members.isLoading || balances.isLoading)
    return (
      <div className="space-y-4">
        <Skeleton className="h-48" />
        <Skeleton className="h-36" />
      </div>
    )
  if (members.isError)
    return (
      <ErrorState
        message={parseApiError(members.error).message}
        retry={() => void members.refetch()}
      />
    )
  if (balances.isError)
    return (
      <ErrorState
        message={parseApiError(balances.error).message}
        retry={() => void balances.refetch()}
      />
    )
  const people = members.data ?? []
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Shared expenses & balances</h2>
          <p className="text-sm text-slate-500">
            The API provides balances, but not an expense or settlement history list.
          </p>
        </div>
        <Button onClick={() => setShowExpenseForm((value) => !value)}>
          {showExpenseForm ? 'Close form' : 'Add expense'}
        </Button>
      </div>
      {showExpenseForm && (
        <ExpenseForm tripId={tripId} members={people} onCreated={() => setShowExpenseForm(false)} />
      )}
      {balances.data?.length === 0 ? (
        <EmptyState title="No balances to show">
          Trip members will appear here after the first balance update.
        </EmptyState>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {balances.data?.map((balance) => (
            <Card key={balance.userId} className="p-4">
              <p className="font-semibold">{balance.fullName}</p>
              <p
                className={`mt-2 flex items-center gap-1 text-xl font-bold ${balance.netBalance > 0.005 ? 'text-emerald-700' : balance.netBalance < -0.005 ? 'text-rose-700' : 'text-slate-500'}`}
              >
                {balance.netBalance > 0.005 ? (
                  <ArrowDownLeft size={18} />
                ) : balance.netBalance < -0.005 ? (
                  <ArrowUpRight size={18} />
                ) : null}
                {formatCurrency(balance.netBalance)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {balance.netBalance > 0.005
                  ? 'is owed'
                  : balance.netBalance < -0.005
                    ? 'owes'
                    : 'settled up'}
              </p>
            </Card>
          ))}
        </div>
      )}
      {suggestions.length > 0 && (
        <Card>
          <h3 className="mb-3 font-semibold">Suggested payments</h3>
          <ul className="space-y-2 text-sm">
            {suggestions.map((item, index) => (
              <li
                key={`${item.from}-${item.to}-${index}`}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-4 py-3"
              >
                <span>
                  <strong>{item.from}</strong> pays <strong>{item.to}</strong>
                </span>
                <span className="font-semibold">{formatCurrency(item.amount / 100)}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
      {people.length > 0 && (
        <SettlementForm tripId={tripId} members={people} suggestions={suggestions} />
      )}
    </div>
  )
}
