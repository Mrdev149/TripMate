import { Bell, Check } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { notificationsApi } from '../../api/notifications'
import { Button, Card, EmptyState, ErrorState, Skeleton } from '../../components/ui'
import { formatDateTime } from '../../lib/dates'
import { parseApiError } from '../../lib/parseApiError'
import { toast } from 'sonner'

export function NotificationsPage() {
  const client = useQueryClient()
  const notifications = useQuery({
    queryKey: ['notifications'],
    queryFn: notificationsApi.list,
    refetchInterval: 45_000,
  })
  const markRead = useMutation({
    mutationFn: notificationsApi.markRead,
    onSuccess: () => client.invalidateQueries({ queryKey: ['notifications'] }),
    onError: (error) => toast.error(parseApiError(error).message),
  })
  if (notifications.isLoading)
    return (
      <div className="space-y-3">
        <Skeleton className="h-24" />
        <Skeleton className="h-24" />
      </div>
    )
  if (notifications.isError)
    return (
      <ErrorState
        message={parseApiError(notifications.error).message}
        retry={() => void notifications.refetch()}
      />
    )
  return (
    <>
      <div className="mb-6 flex items-end justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold text-brand">
            <Bell size={16} />
            Updates
          </p>
          <h1 className="mt-1 text-2xl font-bold">Notifications</h1>
        </div>
        <p className="text-sm text-slate-500">Refreshes every 45 seconds</p>
      </div>
      {!notifications.data?.length ? (
        <EmptyState title="You’re all caught up">TripMate activity will appear here.</EmptyState>
      ) : (
        <div className="space-y-3">
          {notifications.data.map((item) => (
            <Card key={item.id} className={item.read ? '' : 'border-brand/20'}>
              <div className="flex items-start gap-3">
                <span
                  className={`mt-2 h-2.5 w-2.5 shrink-0 rounded-full ${item.read ? 'bg-slate-200' : 'bg-brand'}`}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h2 className="font-semibold">{item.title}</h2>
                    <time className="text-xs text-slate-400">{formatDateTime(item.createdAt)}</time>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{item.message}</p>
                  <div className="mt-3 flex gap-4 text-sm font-semibold">
                    <>
                      {item.tripId && (
                        <Link className="text-brand hover:underline" to={`/trips/${item.tripId}`}>
                          Open trip
                        </Link>
                      )}
                      {!item.read && (
                        <Button
                          variant="ghost"
                          className="min-h-0 p-0 text-brand"
                          disabled={markRead.isPending}
                          onClick={() => markRead.mutate(item.id)}
                        >
                          <Check size={15} />
                          Mark as read
                        </Button>
                      )}
                    </>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  )
}
