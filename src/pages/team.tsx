import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import type { EmployeeUser } from '../lib/api'

/** Turn an email into a display name: "jane.doe@x.com" -> "Jane Doe". */
function displayName(email: string): string {
  const raw = email.split('@')[0].replace(/[._-]+/g, ' ').trim()
  return raw.replace(/\b\w/g, c => c.toUpperCase()) || 'User'
}

function initials(name: string): string {
  const parts = name.split(' ').filter(Boolean)
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || 'U'
}

export default function Team() {
  const [users, setUsers] = useState<EmployeeUser[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function load() {
    setLoading(true)
    try {
      const { users } = await api<{ users: EmployeeUser[] }>('/users', { auth: true })
      setUsers(users)
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load employees.')
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => { load() }, [])

  return (
    <div className="mx-auto max-w-6xl px-6 py-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Employees</h2>
          <p className="text-sm text-gray-500">
            {loading ? 'Loading…' : `${users.length} registered employee${users.length === 1 ? '' : 's'}`}
          </p>
        </div>
        <button onClick={load} className="text-xs font-medium text-orange-500 hover:text-orange-600">Refresh</button>
      </div>

      {error && <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>}

      {loading ? (
        <p className="py-16 text-center text-sm text-gray-400">Loading employees…</p>
      ) : users.length === 0 ? (
        <p className="py-16 text-center text-sm text-gray-400">No employees registered yet.</p>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <ul className="divide-y divide-gray-100">
            {users.map(u => {
              const name = u.userName || displayName(u.email)
              const isAdmin = u.role === 'admin'
              return (
                <li key={u.id} className="flex items-center gap-3 px-5 py-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-rose-400 to-orange-400 text-sm font-semibold text-white">
                    {initials(name)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-gray-900">{name}</p>
                    <p className="truncate text-xs text-gray-500">{u.email}</p>
                  </div>
                  {u.department && (
                    <span className="hidden shrink-0 text-xs text-gray-400 sm:block">{u.department}</span>
                  )}
                  <span
                    className={`shrink-0 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize
                      ${isAdmin ? 'bg-orange-100 text-orange-600' : 'bg-sky-100 text-sky-600'}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${isAdmin ? 'bg-orange-500' : 'bg-sky-500'}`} />
                    {u.role}
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}
