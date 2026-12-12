import { Bell, Compass, LogOut, Settings, Shield, X } from 'lucide-react'
import { startTransition, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { notificationsApi } from '../api/notifications'
import { useAuth } from '../auth/useAuth'
import { formatDateTime } from '../lib/dates'
import { parseApiError } from '../lib/parseApiError'
import { Button } from './ui'
import { toast } from 'sonner'

export function AppLayout() {
  const { user, logout } = useAuth()
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const notifications = useQuery({
    queryKey: ['notifications'],
    queryFn: notificationsApi.list,
    refetchInterval: 45_000,
    refetchIntervalInBackground: true,
  })
  const markRead = useMutation({
    mutationFn: notificationsApi.markRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
    onError: (error) => toast.error(parseApiError(error).message),
  })
  const unreadCount = notifications.data?.filter((item) => !item.read).length ?? 0
  const closeMenus = () => {
    setMobileMenuOpen(false)
    setNotificationsOpen(false)
  }
  const handleLogout = () => {
    startTransition(() => {
      navigate('/', { replace: true })
      logout()
      queryClient.clear()
      closeMenus()
    })
    toast.success('You are signed out.')
  }
  const navClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-brand-soft text-brand' : 'text-slate-600 hover:bg-slate-100'}`

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <header className="app-theme-header sticky top-0 z-30 border-b backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            to="/"
            className="flex shrink-0 items-center gap-2 font-bold text-ink"
            onClick={closeMenus}
          >
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-white">
              <Compass size={18} />
            </span>
            <span className="brand-logo">TripMate</span>
          </Link>
          <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
            <NavLink to="/trips" className={navClass}>
              My trips
            </NavLink>
            {user?.role === 'ADMIN' && (
              <NavLink to="/admin/users" className={navClass}>
                <Shield size={15} className="mr-1 inline" />
                Admin
              </NavLink>
            )}
          </nav>
          <div className="flex items-center gap-2">
            <div className="relative">
              <button
                aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
                aria-expanded={notificationsOpen}
                onClick={() => setNotificationsOpen((open) => !open)}
                className="relative grid h-10 w-10 place-items-center rounded-xl text-slate-600 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
              >
                <Bell size={19} />
                {unreadCount > 0 && (
                  <span className="absolute right-1 top-1 grid min-h-4 min-w-4 place-items-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
              {notificationsOpen && (
                <div
                  className="app-theme-surface absolute right-0 top-12 z-40 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 shadow-xl"
                  role="region"
                  aria-label="Notifications"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                    <h2 className="font-semibold">Notifications</h2>
                    <button
                      aria-label="Close notifications"
                      onClick={() => setNotificationsOpen(false)}
                      className="rounded p-1 text-slate-500 hover:bg-slate-100"
                    >
                      <X size={16} />
                    </button>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {notifications.isLoading && (
                      <p className="p-4 text-sm text-slate-500">Loading notifications…</p>
                    )}
                    {notifications.isError && (
                      <p role="alert" className="p-4 text-sm text-rose-700">
                        {parseApiError(notifications.error).message}
                      </p>
                    )}
                    {notifications.data?.length === 0 && (
                      <p className="p-4 text-sm text-slate-500">You’re all caught up.</p>
                    )}
                    {notifications.data?.map((item) => (
                      <div
                        key={item.id}
                        className={`border-b border-slate-100 p-4 ${item.read ? '' : 'bg-brand-soft/50'}`}
                      >
                        <div className="flex items-start gap-3">
                          <span
                            className={`mt-1 h-2 w-2 shrink-0 rounded-full ${item.read ? 'bg-slate-200' : 'bg-brand'}`}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold">{item.title}</p>
                            <p className="mt-1 text-sm text-slate-600">{item.message}</p>
                            <p className="mt-2 text-xs text-slate-400">
                              {formatDateTime(item.createdAt)}
                            </p>
                            <div className="mt-2 flex gap-3 text-xs font-semibold text-brand">
                              {item.tripId && (
                                <Link to={`/trips/${item.tripId}`} onClick={closeMenus}>
                                  Open trip
                                </Link>
                              )}
                              {!item.read && (
                                <button
                                  onClick={() => markRead.mutate(item.id)}
                                  disabled={markRead.isPending}
                                >
                                  Mark read
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <Link
                    to="/notifications"
                    onClick={closeMenus}
                    className="block border-t border-slate-100 p-3 text-center text-sm font-semibold text-brand hover:bg-slate-50"
                  >
                    View all notifications
                  </Link>
                </div>
              )}
            </div>
            <div className="hidden text-right sm:block">
              <p className="max-w-40 truncate text-sm font-semibold">{user?.fullName}</p>
              <p className="text-xs text-slate-500">
                {user?.role === 'ADMIN' ? 'Administrator' : 'Trip planner'}
              </p>
            </div>
            <Link
              to="/settings"
              aria-label="Account settings"
              className="grid h-10 w-10 place-items-center rounded-xl text-slate-600 hover:bg-slate-100"
            >
              <Settings size={18} />
            </Link>
            <Button variant="ghost" onClick={handleLogout} className="hidden px-3 sm:inline-flex">
              <LogOut size={16} />
              Sign out
            </Button>
            <button
              className="grid h-10 w-10 place-items-center rounded-xl hover:bg-slate-100 md:hidden"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((open) => !open)}
            >
              {mobileMenuOpen ? <X size={20} /> : <span className="text-xl">☰</span>}
            </button>
          </div>
        </div>
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="app-theme-header border-t px-4 py-3 md:hidden"
          >
            <NavLink to="/trips" onClick={closeMenus} className={navClass}>
              My trips
            </NavLink>
            {user?.role === 'ADMIN' && (
              <NavLink to="/admin/users" onClick={closeMenus} className={navClass}>
                Admin users
              </NavLink>
            )}
            <button
              onClick={handleLogout}
              className="ml-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600"
            >
              Sign out
            </button>
          </nav>
        )}
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        <Outlet />
      </main>
      <footer className="mx-auto max-w-7xl px-4 pb-8 text-center text-xs text-slate-400 sm:px-6">
        Made for the trips worth remembering.
      </footer>
    </div>
  )
}
