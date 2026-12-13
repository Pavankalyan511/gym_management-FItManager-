import { useEffect, useState } from 'react'
import { Search, Users } from 'lucide-react'
import api from '../services/api'
import Loading from '../components/common/Loading'
import EmptyState from '../components/common/EmptyState'
import StatusBadge from '../components/common/StatusBadge'
import { errorMessage, formatDate } from '../utils/format'

export default function Members() {
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/admin/users').then(({ data }) => setUsers(data.filter((u) => u.role === 'member'))).catch((err) => setError(errorMessage(err))).finally(() => setLoading(false))
  }, [])

  const visible = users.filter((u) => {
    const matchesSearch = `${u.name} ${u.email}`.toLowerCase().includes(search.toLowerCase())
    const matchesFilter = filter === 'all' || (filter === 'active' ? u.is_active : !u.is_active)
    return matchesSearch && matchesFilter
  })

  if (loading) return <Loading label="Loading members..." />
  if (error) return <div className="rounded-2xl border border-rose-100 bg-rose-50 p-5 text-sm text-rose-700">{error}</div>
  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm"><Search className="absolute left-3.5 top-3 text-slate-400" size={17} /><input className="input pl-10" placeholder="Search name or email" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
        <select className="input w-full sm:w-40" value={filter} onChange={(e) => setFilter(e.target.value)}><option value="all">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option></select>
      </div>
      {visible.length ? <div className="table-wrap"><table className="table"><thead><tr><th>Member</th><th>Status</th><th>Joined</th></tr></thead><tbody>{visible.map((u) => <tr key={u._id}><td><div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-sm font-bold text-brand-700">{u.name?.[0]}</span><div><p className="font-semibold text-slate-900">{u.name}</p><p className="text-xs text-slate-400">{u.email}</p></div></div></td><td><StatusBadge active={u.is_active} /></td><td>{formatDate(u.createdAt)}</td></tr>)}</tbody></table></div> : <div className="card"><EmptyState icon={Users} title="No members found" description="Try changing your search or status filter." /></div>}
    </div>
  )
}
