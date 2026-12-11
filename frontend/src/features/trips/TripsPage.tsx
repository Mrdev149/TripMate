import { zodResolver } from '@hookform/resolvers/zod'
import { CalendarDays, MapPin, Plus, Users } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { z } from 'zod'
import { tripsApi, type TripInput } from '../../api/trips'
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  PageTitle,
  Skeleton,
  TextField,
} from '../../components/ui'
import { formatDate } from '../../lib/dates'
import { applyApiFieldErrors, parseApiError } from '../../lib/parseApiError'
import { toast } from 'sonner'

const tripSchema = z
  .object({
    title: z.string().trim().min(1, 'Trip title is required').max(150),
    description: z.string().max(1000),
    destination: z.string().trim().min(1, 'Destination is required').max(200),
    startDate: z.string().min(1, 'Start date is required'),
    endDate: z.string().min(1, 'End date is required'),
  })
  .refine((value) => value.endDate >= value.startDate, {
    path: ['endDate'],
    message: 'End date must be on or after the start date.',
  })

function CreateTripForm({ onCreated }: { onCreated: () => void }) {
  const queryClient = useQueryClient()
  const form = useForm<TripInput>({
    resolver: zodResolver(tripSchema),
    defaultValues: { title: '', description: '', destination: '', startDate: '', endDate: '' },
  })
  const createTrip = useMutation({
    mutationFn: tripsApi.create,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['trips'] })
      toast.success('Your trip is ready to plan.')
      onCreated()
    },
    onError: (error) => {
      const parsed = parseApiError(error)
      applyApiFieldErrors(parsed.fieldErrors, form.setError)
      toast.error(parsed.message)
    },
  })
  return (
    <Card>
      <h2 className="mb-4 text-lg font-semibold">Create a trip</h2>
      <form
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={form.handleSubmit((value) => createTrip.mutate(value))}
      >
        <TextField
          label="Trip title"
          placeholder="A week in Lisbon"
          {...form.register('title')}
          error={form.formState.errors.title?.message}
        />
        <TextField
          label="Destination"
          placeholder="Lisbon, Portugal"
          {...form.register('destination')}
          error={form.formState.errors.destination?.message}
        />
        <TextField
          label="Start date"
          type="date"
          {...form.register('startDate')}
          error={form.formState.errors.startDate?.message}
        />
        <TextField
          label="End date"
          type="date"
          {...form.register('endDate')}
          error={form.formState.errors.endDate?.message}
        />
        <TextField
          label="Description (optional)"
          className="sm:col-span-2"
          placeholder="A little context for your group"
          {...form.register('description')}
          error={form.formState.errors.description?.message}
        />
        {form.formState.errors.root?.message && (
          <p role="alert" className="text-sm text-rose-700 sm:col-span-2">
            {form.formState.errors.root.message}
          </p>
        )}
        <div className="flex gap-2 sm:col-span-2">
          <Button type="submit" busy={createTrip.isPending}>
            Create trip
          </Button>
          <Button type="button" variant="secondary" onClick={onCreated}>
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  )
}

export function TripsPage() {
  const [creating, setCreating] = useState(false)
  const trips = useQuery({ queryKey: ['trips'], queryFn: tripsApi.list })
  return (
    <>
      <PageTitle
        title="Your trips"
        description="Bring the details together, then enjoy the journey."
        action={
          <Button onClick={() => setCreating((value) => !value)}>
            <Plus size={16} />
            {creating ? 'Close form' : 'Plan a trip'}
          </Button>
        }
      />
      {creating && (
        <div className="mb-6">
          <CreateTripForm onCreated={() => setCreating(false)} />
        </div>
      )}
      {trips.isLoading && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-48" />
          ))}
        </div>
      )}
      {trips.isError && (
        <ErrorState
          message={parseApiError(trips.error).message}
          retry={() => void trips.refetch()}
        />
      )}
      {trips.data?.length === 0 && !creating && (
        <EmptyState title="No trips yet">
          Create a trip to start planning with your group.
        </EmptyState>
      )}
      {trips.data && trips.data.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {trips.data.map((trip) => (
            <Link
              key={trip.id}
              to={`/trips/${trip.id}`}
              className="group rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
            >
              <Card className="h-full transition group-hover:-translate-y-0.5 group-hover:shadow-lg">
                <div className="flex items-start justify-between gap-3">
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand">
                    <MapPin size={20} />
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                    {trip.ownerName === '' ? 'Trip' : `By ${trip.ownerName}`}
                  </span>
                </div>
                <h2 className="mt-4 text-lg font-bold text-ink group-hover:text-brand">
                  {trip.title}
                </h2>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                  <MapPin size={14} />
                  {trip.destination}
                </p>
                {trip.description && (
                  <p className="mt-3 line-clamp-2 text-sm text-slate-600">{trip.description}</p>
                )}
                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <CalendarDays size={14} />
                    {formatDate(trip.startDate)} – {formatDate(trip.endDate)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users size={14} />
                    Open plan <span aria-hidden="true">→</span>
                  </span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </>
  )
}
