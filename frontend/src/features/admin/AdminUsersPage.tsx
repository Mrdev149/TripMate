import { Search, Shield } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { adminApi } from '../../api/admin'
import { Card, EmptyState, ErrorState, PageTitle, Skeleton } from '../../components/ui'
import { parseApiError } from '../../lib/parseApiError'

export function AdminUsersPage() {
  const [search, setSearch] = useState('')
  const users = useQuery({ queryKey: ['admin-users'], queryFn: adminApi.listUsers })
  const visibleUsers = users.data?.filter((user) =>
    `${user.fullName} ${user.email}`.toLowerCase().includes(search.toLowerCase()),
  )
  return (
    <>
      <PageTitle title="User administration" description="Review and manage TripMate accounts." />
      <div className="mb-4 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3">
        <Search size={17} className="text-slate-400" />
        <input
          aria-label="Search users"
          placeholder="Search name or email"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="min-h-11 w-full bg-transparent text-sm outline-none"
        />
      </div>
      {users.isLoading && (
        <div className="space-y-3">
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
        </div>
      )}
      {users.isError && (
        <ErrorState
          message={parseApiError(users.error).message}
          retry={() => void users.refetch()}
        />
      )}
      {visibleUsers?.length === 0 && <EmptyState title="No users match" />}
      {visibleUsers && visibleUsers.length > 0 && (
        <Card className="overflow-x-auto p-0">
          <table className="w-full min-w-[38rem] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3">User</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleUsers.map((user) => (
                <tr key={user.id}>
                  <td className="px-5 py-4">
                    <p className="font-semibold">{user.fullName}</p>
                    <p className="text-xs text-slate-500">{user.email}</p>
                  </td>
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center gap-1">
                      <Shield size={14} />
                      {user.role}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${user.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}
                    >
                      {user.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <Link
                      to={`/admin/users/${user.id}`}
                      className="font-semibold text-brand hover:underline"
                    >
                      Manage
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
      <p className="mt-4 text-xs text-amber-800">
        Admin access is hidden and guarded in this client only; server method security is not
        enabled yet.
      </p>
    </>
  )
}
