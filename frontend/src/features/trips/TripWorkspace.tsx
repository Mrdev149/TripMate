import {
  CalendarDays,
  ClipboardList,
  CreditCard,
  FileText,
  Info,
  Users,
  UserPlus,
} from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { tripsApi, type TripInput } from '../../api/trips'
import { useAuth } from '../../auth/useAuth'
import { Button, Card, ErrorState, PageTitle, Skeleton, TextField } from '../../components/ui'
import { formatDate } from '../../lib/dates'
import { parseApiError } from '../../lib/parseApiError'
import { toast } from 'sonner'
import type { Trip } from '../../types/api'
import { MembersSection } from './sections/MembersSection'
import { ItinerariesSection } from './sections/ItinerariesSection'
import { ExpensesSection } from './sections/ExpensesSection'
import { DocumentsSection } from './sections/DocumentsSection'
import { InvitationsSection } from './sections/InvitationsSection'

type TripTab = 'overview' | 'members' | 'itinerary' | 'expenses' | 'documents' | 'invite'

function TripOverview({ tripId, trip, isOwner }: { tripId: number; trip: Trip; isOwner: boolean }) {
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(trip.title)
  const [destination, setDestination] = useState(trip.destination)
  const [description, setDescription] = useState(trip.description ?? '')
  const [startDate, setStartDate] = useState(trip.startDate)
  const [endDate, setEndDate] = useState(trip.endDate)
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const updateTrip = useMutation({
    mutationFn: (input: TripInput) => tripsApi.update(tripId, input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['trip', tripId] })
      await queryClient.invalidateQueries({ queryKey: ['trips'] })
      toast.success('Trip details updated.')
      setEditing(false)
    },
    onError: (error) => toast.error(parseApiError(error).message),
  })
  const deleteTrip = useMutation({
    mutationFn: () => tripsApi.remove(tripId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['trips'] })
      toast.success('Trip deleted.')
      navigate('/trips')
    },
    onError: (error) => toast.error(parseApiError(error).message),
  })
  const save = () => {
    if (!title.trim() || !destination.trim() || !startDate || !endDate) {
      toast.error('Title, destination, and both dates are required.')
      return
    }
    if (endDate < startDate) {
      toast.error('End date must be on or after the start date.')
      return
    }
    updateTrip.mutate({ title, destination, description, startDate, endDate })
  }
  return (
    <div className="grid gap-5 lg:grid-cols-[1.4fr_.8fr]">
      <Card>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-brand">
              Trip overview
            </p>
            <h2 className="mt-1 text-xl font-bold">{trip.destination}</h2>
          </div>
          {isOwner && (
            <Button variant="secondary" onClick={() => setEditing((value) => !value)}>
              {editing ? 'Cancel edit' : 'Edit trip'}
            </Button>
          )}
        </div>
        {editing ? (
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <TextField
              label="Title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
            <TextField
              label="Destination"
              value={destination}
              onChange={(event) => setDestination(event.target.value)}
            />
            <TextField
              label="Start date"
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
            />
            <TextField
              label="End date"
              type="date"
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
            />
            <TextField
              label="Description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="sm:col-span-2"
            />
            <Button onClick={save} busy={updateTrip.isPending}>
              Save changes
            </Button>
          </div>
        ) : (
          <>
            <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-600">
              {trip.description || 'Add a description to share the plan with your group.'}
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-medium uppercase text-slate-400">Dates</p>
                <p className="mt-1 font-semibold">
                  {formatDate(trip.startDate)} – {formatDate(trip.endDate)}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-medium uppercase text-slate-400">Trip owner</p>
                <p className="mt-1 font-semibold">{trip.ownerName}</p>
              </div>
            </div>
          </>
        )}
        {isOwner && (
          <div className="mt-6 border-t border-slate-100 pt-4">
            <Button
              variant="danger"
              onClick={() =>
                window.confirm(`Delete “${trip.title}”? This cannot be undone.`) &&
                deleteTrip.mutate()
              }
              busy={deleteTrip.isPending}
            >
              Delete trip
            </Button>
          </div>
        )}
      </Card>
      <Card className="bg-gradient-to-br from-brand to-brand-dark text-white">
        <div className="flex h-full flex-col justify-between gap-10">
          <div>
            <CalendarDays className="mb-4 text-white/75" size={24} />
            <h3 className="text-lg font-bold">A good plan leaves room for the unexpected.</h3>
            <p className="mt-2 text-sm text-white/75">
              Keep your group's itinerary, shared costs, and documents in one place.
            </p>
          </div>
          <p className="text-sm font-medium text-white/80">
            {formatDate(trip.startDate, { month: 'long', day: 'numeric' })} · {trip.destination}
          </p>
        </div>
      </Card>
    </div>
  )
}

const tabs: { id: TripTab; label: string; icon: typeof Info }[] = [
  { id: 'overview', label: 'Overview', icon: Info },
  { id: 'members', label: 'Members', icon: Users },
  { id: 'itinerary', label: 'Itinerary', icon: ClipboardList },
  { id: 'expenses', label: 'Expenses', icon: CreditCard },
  { id: 'documents', label: 'Documents', icon: FileText },
  { id: 'invite', label: 'Invite', icon: UserPlus },
]

export function TripWorkspace() {
  const { tripId: rawTripId } = useParams()
  const tripId = Number(rawTripId)
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState<TripTab>('overview')
  const trip = useQuery({
    queryKey: ['trip', tripId],
    queryFn: () => tripsApi.get(tripId),
    enabled: Number.isFinite(tripId),
  })
  const tripMembers = useQuery({
    queryKey: ['members', tripId],
    queryFn: () => tripsApi.members(tripId),
    enabled: trip.isSuccess,
  })

  if (!Number.isFinite(tripId)) return <ErrorState message="That trip link is not valid." />
  if (trip.isLoading)
    return (
      <>
        <Skeleton className="mb-6 h-24" />
        <Skeleton className="h-72" />
      </>
    )
  if (trip.isError || !trip.data)
    return (
      <ErrorState message={parseApiError(trip.error).message} retry={() => void trip.refetch()} />
    )
  if (tripMembers.isLoading)
    return (
      <>
        <Skeleton className="mb-6 h-16" />
        <Skeleton className="h-72" />
      </>
    )
  if (tripMembers.isError)
    return (
      <ErrorState
        message={parseApiError(tripMembers.error).message}
        retry={() => void tripMembers.refetch()}
      />
    )

  const isOwner = trip.data.ownerId === user?.id
  const currentMember = tripMembers.data?.find((member) => member.userId === user?.id)
  const canEditItinerary = isOwner || currentMember?.role === 'EDITOR'
  return (
    <>
      <PageTitle
        title={trip.data.title}
        description={`${trip.data.destination} · ${formatDate(trip.data.startDate)} – ${formatDate(trip.data.endDate)}`}
      />
      <div
        role="tablist"
        aria-label="Trip sections"
        className="mb-6 flex gap-1 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-1.5"
      >
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            role="tab"
            aria-selected={activeTab === id}
            onClick={() => setActiveTab(id)}
            className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium ${activeTab === id ? 'bg-brand text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            <Icon size={16} />
            {label}
          </button>
        ))}
      </div>
      <div role="tabpanel">
        {activeTab === 'overview' && (
          <TripOverview tripId={tripId} trip={trip.data} isOwner={isOwner} />
        )}
        {activeTab === 'members' && <MembersSection tripId={tripId} isOwner={isOwner} />}
        {activeTab === 'itinerary' && (
          <ItinerariesSection tripId={tripId} canEdit={canEditItinerary} />
        )}
        {activeTab === 'expenses' && <ExpensesSection tripId={tripId} />}
        {activeTab === 'documents' && (
          <DocumentsSection tripId={tripId} isOwner={isOwner} currentUserId={user?.id ?? -1} />
        )}
        {activeTab === 'invite' && <InvitationsSection tripId={tripId} isOwner={isOwner} />}
      </div>
    </>
  )
}
