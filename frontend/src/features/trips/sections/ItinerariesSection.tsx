import { zodResolver } from '@hookform/resolvers/zod'
import { CalendarDays, Clock3, MapPin, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { z } from 'zod'
import { itinerariesApi, type ActivityInput, type ItineraryInput } from '../../../api/itineraries'
import { Button, Card, EmptyState, ErrorState, Skeleton, TextField } from '../../../components/ui'
import { formatDate, formatTime } from '../../../lib/dates'
import { formatCurrency } from '../../../lib/money'
import { applyApiFieldErrors, parseApiError } from '../../../lib/parseApiError'
import type { Activity, Itinerary } from '../../../types/api'
import { toast } from 'sonner'

const itinerarySchema = z.object({
  date: z.string().min(1, 'Choose a day for this itinerary.'),
  note: z.string().max(1000),
})

const activitySchema = z.object({
  title: z.string().trim().min(1, 'Activity title is required.').max(150),
  description: z.string().max(1000),
  location: z.string().max(200),
  startTime: z.string().min(1, 'Start time is required.'),
  endTime: z.string().min(1, 'End time is required.'),
  estimatedCost: z.string().regex(/^\d+(?:\.\d{0,2})?$/, 'Enter a valid cost.'),
  displayOrder: z.coerce.number().int().min(0),
})

type ActivityFormValues = z.infer<typeof activitySchema>

function ItineraryForm({ tripId, onCreated }: { tripId: number; onCreated: () => void }) {
  const queryClient = useQueryClient()
  const form = useForm<ItineraryInput>({
    resolver: zodResolver(itinerarySchema),
    defaultValues: { date: '', note: '' },
  })
  const mutation = useMutation({
    mutationFn: itinerariesApi.create.bind(null, tripId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['itineraries', tripId] })
      form.reset()
      onCreated()
      toast.success('Itinerary day added.')
    },
    onError: (error) => {
      const parsed = parseApiError(error)
      applyApiFieldErrors(parsed.fieldErrors, form.setError)
      toast.error(parsed.message)
    },
  })
  return (
    <Card>
      <h3 className="mb-4 font-semibold">Add an itinerary day</h3>
      <form
        className="grid gap-4 sm:grid-cols-[1fr_2fr_auto] sm:items-end"
        onSubmit={form.handleSubmit((value) => mutation.mutate(value))}
      >
        <TextField
          label="Date"
          type="date"
          {...form.register('date')}
          error={form.formState.errors.date?.message}
        />
        <TextField
          label="Day notes"
          placeholder="Ideas, reminders, or a theme"
          {...form.register('note')}
          error={form.formState.errors.note?.message}
        />
        <Button type="submit" busy={mutation.isPending}>
          <Plus size={16} />
          Add day
        </Button>
      </form>
    </Card>
  )
}

function ActivityEditor({
  tripId,
  itineraryId,
  activity,
  onDone,
}: {
  tripId: number
  itineraryId: number
  activity?: Activity
  onDone: () => void
}) {
  const queryClient = useQueryClient()
  const form = useForm<ActivityFormValues>({
    resolver: zodResolver(activitySchema),
    defaultValues: {
      title: activity?.title ?? '',
      description: activity?.description ?? '',
      location: activity?.location ?? '',
      startTime: activity ? formatTime(activity.startTime) : '09:00',
      endTime: activity ? formatTime(activity.endTime) : '10:00',
      estimatedCost: activity?.estimatedCost?.toFixed(2) ?? '0.00',
      displayOrder: activity?.displayOrder ?? 0,
    },
  })
  const save = useMutation({
    mutationFn: (input: ActivityInput) =>
      activity
        ? itinerariesApi.updateActivity(tripId, itineraryId, activity.id, input)
        : itinerariesApi.createActivity(tripId, itineraryId, input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['itineraries', tripId] })
      toast.success(activity ? 'Activity updated.' : 'Activity added.')
      onDone()
    },
    onError: (error) => toast.error(parseApiError(error).message),
  })
  const submit = form.handleSubmit((values) => {
    if (values.endTime < values.startTime) {
      form.setError('endTime', { message: 'End time must be after start time.' })
      return
    }
    save.mutate({ ...values, estimatedCost: Number(values.estimatedCost || 0) })
  })
  return (
    <form
      onSubmit={submit}
      className="mt-4 grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      <TextField
        label="Activity"
        placeholder="Visit the old town"
        {...form.register('title')}
        error={form.formState.errors.title?.message}
      />
      <TextField
        label="Location"
        placeholder="Optional"
        {...form.register('location')}
        error={form.formState.errors.location?.message}
      />
      <TextField
        label="Estimated cost"
        type="number"
        min="0"
        step="0.01"
        {...form.register('estimatedCost')}
        error={form.formState.errors.estimatedCost?.message}
      />
      <TextField
        label="Start time"
        type="time"
        {...form.register('startTime')}
        error={form.formState.errors.startTime?.message}
      />
      <TextField
        label="End time"
        type="time"
        {...form.register('endTime')}
        error={form.formState.errors.endTime?.message}
      />
      <TextField
        label="Description"
        {...form.register('description')}
        error={form.formState.errors.description?.message}
      />
      <div className="flex gap-2 sm:col-span-2 lg:col-span-3">
        <Button type="submit" busy={save.isPending}>
          {activity ? 'Save activity' : 'Add activity'}
        </Button>
        <Button type="button" variant="secondary" onClick={onDone}>
          Cancel
        </Button>
      </div>
    </form>
  )
}

function ItineraryDay({
  tripId,
  itinerary,
  canEdit,
}: {
  tripId: number
  itinerary: Itinerary
  canEdit: boolean
}) {
  const queryClient = useQueryClient()
  const [addingActivity, setAddingActivity] = useState(false)
  const [editingActivity, setEditingActivity] = useState<number | null>(null)
  const [editingDay, setEditingDay] = useState(false)
  const [date, setDate] = useState(itinerary.date)
  const [note, setNote] = useState(itinerary.notes ?? '')
  const updateDay = useMutation({
    mutationFn: () => itinerariesApi.update(tripId, itinerary.id, { date, note }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['itineraries', tripId] })
      setEditingDay(false)
      toast.success('Itinerary day updated.')
    },
    onError: (error) => toast.error(parseApiError(error).message),
  })
  const deleteDay = useMutation({
    mutationFn: () => itinerariesApi.remove(tripId, itinerary.id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['itineraries', tripId] })
      toast.success('Itinerary day removed.')
    },
    onError: (error) => toast.error(parseApiError(error).message),
  })
  const deleteActivity = useMutation({
    mutationFn: (activityId: number) =>
      itinerariesApi.removeActivity(tripId, itinerary.id, activityId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['itineraries', tripId] }),
    onError: (error) => toast.error(parseApiError(error).message),
  })
  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand">
            <CalendarDays size={20} />
          </span>
          <div>
            {editingDay ? (
              <div className="grid gap-2 sm:grid-cols-2">
                <TextField
                  label="Date"
                  type="date"
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                />
                <TextField
                  label="Notes"
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                />
              </div>
            ) : (
              <>
                <h3 className="font-bold">
                  {formatDate(itinerary.date, { weekday: 'long', month: 'long', day: 'numeric' })}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  {itinerary.notes || 'No notes for this day yet.'}
                </p>
              </>
            )}
          </div>
        </div>
        {canEdit && (
          <div className="flex gap-1">
            {editingDay ? (
              <>
                <Button
                  variant="ghost"
                  onClick={() => updateDay.mutate()}
                  busy={updateDay.isPending}
                >
                  Save
                </Button>
                <Button variant="ghost" onClick={() => setEditingDay(false)}>
                  Cancel
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="ghost"
                  aria-label="Edit itinerary day"
                  onClick={() => setEditingDay(true)}
                >
                  <Pencil size={16} />
                </Button>
                <Button
                  variant="ghost"
                  aria-label="Delete itinerary day"
                  className="text-rose-700"
                  onClick={() =>
                    window.confirm('Delete this day and its activities?') && deleteDay.mutate()
                  }
                  busy={deleteDay.isPending}
                >
                  <Trash2 size={16} />
                </Button>
              </>
            )}
          </div>
        )}
      </div>
      <div className="mt-5 border-l-2 border-brand/20 pl-4">
        {itinerary.activities.length === 0 && (
          <p className="py-2 text-sm text-slate-400">No activities planned for this day.</p>
        )}
        <ul className="space-y-3">
          {[...itinerary.activities]
            .sort((a, b) => a.startTime.localeCompare(b.startTime))
            .map((activity) => (
              <li
                key={activity.id}
                className="relative rounded-xl bg-slate-50 p-3 before:absolute before:-left-[1.38rem] before:top-4 before:h-2 before:w-2 before:rounded-full before:bg-brand"
              >
                {editingActivity === activity.id ? (
                  <ActivityEditor
                    tripId={tripId}
                    itineraryId={itinerary.id}
                    activity={activity}
                    onDone={() => setEditingActivity(null)}
                  />
                ) : (
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold">{activity.title}</p>
                      <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <Clock3 size={13} />
                          {formatTime(activity.startTime)}–{formatTime(activity.endTime)}
                        </span>
                        {activity.location && (
                          <span className="flex items-center gap-1">
                            <MapPin size={13} />
                            {activity.location}
                          </span>
                        )}
                      </p>
                      {activity.description && (
                        <p className="mt-2 text-sm text-slate-600">{activity.description}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      {activity.estimatedCost !== null && activity.estimatedCost > 0 && (
                        <span className="mr-2 text-xs text-slate-500">
                          Est. {formatCurrency(activity.estimatedCost)}
                        </span>
                      )}
                      {canEdit && (
                        <Button
                          variant="ghost"
                          aria-label={`Edit ${activity.title}`}
                          className="px-2"
                          onClick={() => setEditingActivity(activity.id)}
                        >
                          <Pencil size={15} />
                        </Button>
                      )}
                      {canEdit && (
                        <Button
                          variant="ghost"
                          aria-label={`Delete ${activity.title}`}
                          className="px-2 text-rose-700"
                          onClick={() =>
                            window.confirm(`Delete “${activity.title}”?`) &&
                            deleteActivity.mutate(activity.id)
                          }
                          busy={deleteActivity.isPending}
                        >
                          <Trash2 size={15} />
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </li>
            ))}
        </ul>
        {canEdit && addingActivity ? (
          <ActivityEditor
            tripId={tripId}
            itineraryId={itinerary.id}
            onDone={() => setAddingActivity(false)}
          />
        ) : canEdit ? (
          <Button variant="secondary" className="mt-4" onClick={() => setAddingActivity(true)}>
            <Plus size={15} />
            Add activity
          </Button>
        ) : null}
      </div>
    </Card>
  )
}

export function ItinerariesSection({ tripId, canEdit }: { tripId: number; canEdit: boolean }) {
  const [adding, setAdding] = useState(false)
  const itineraries = useQuery({
    queryKey: ['itineraries', tripId],
    queryFn: () => itinerariesApi.list(tripId),
  })
  if (itineraries.isLoading)
    return (
      <div className="space-y-4">
        <Skeleton className="h-28" />
        <Skeleton className="h-48" />
      </div>
    )
  if (itineraries.isError)
    return (
      <ErrorState
        message={parseApiError(itineraries.error).message}
        retry={() => void itineraries.refetch()}
      />
    )
  const sorted = [...(itineraries.data ?? [])].sort((a, b) => a.date.localeCompare(b.date))
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Itinerary</h2>
          <p className="text-sm text-slate-500">Plan each day and keep activities in time order.</p>
        </div>
        {canEdit && (
          <Button variant="secondary" onClick={() => setAdding((value) => !value)}>
            <Plus size={16} />
            {adding ? 'Close' : 'Add a day'}
          </Button>
        )}
      </div>
      {canEdit && adding && <ItineraryForm tripId={tripId} onCreated={() => setAdding(false)} />}
      {sorted.length === 0 && !adding && (
        <EmptyState title="No itinerary yet">Add a day to start arranging activities.</EmptyState>
      )}
      {sorted.map((itinerary) => (
        <ItineraryDay key={itinerary.id} tripId={tripId} itinerary={itinerary} canEdit={canEdit} />
      ))}
    </div>
  )
}
