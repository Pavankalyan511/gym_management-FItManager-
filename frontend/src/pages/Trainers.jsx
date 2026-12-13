import { useEffect, useState } from 'react'
import { Search, UserRoundCheck } from 'lucide-react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import Loading from '../components/common/Loading'
import EmptyState from '../components/common/EmptyState'
import StatusBadge from '../components/common/StatusBadge'

export default function Trainers() {
  const { role } = useAuth()
  const [trainers, setTrainers] = useState([])
  const [members, setMembers] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        if (role === 'admin') {
          const { data } = await api.get('/admin/users')
          setTrainers(data.filter((u) => u.role === 'trainer'))
        } else if (role === 'trainer') {
          const { data } = await api.get('/trainer/members')
          setMembers(data)
        } else {
          const { data } = await api.get('/memberships/trainers')
          setTrainers(data)
        }
      } catch (err) {
        setError(err?.response?.data?.detail || 'Unable to load trainers')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [role])

  if (loading) return <Loading label="Loading trainer profiles..." />
  if (error) return <div className="rounded-2xl border border-rose-100 bg-rose-50 p-5 text-sm text-rose-700">{error}</div>

  if (role === 'trainer') return (
    <div className="space-y-5">
      {members.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{members.map((m) => <article key={m._id} className="card p-5"><div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-sm font-bold text-violet-700">{m.member_id?.name?.[0] || 'M'}</span><div><h3 className="font-semibold">{m.member_id?.name || 'Member'}</h3><p className="text-xs text-slate-400">{m.member_id?.email}</p></div></div><div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4"><span className="text-xs text-slate-500">{m.plan_id?.name || 'Membership'}</span><StatusBadge active={m.is_active} /></div></article>)}</div> : <div className="card"><EmptyState icon={UserRoundCheck} title="No assigned members" description="Active membership assignments will appear here." /></div>}
    </div>
  )

  const visible = trainers.filter((t) => `${t.name} ${t.email || ''}`.toLowerCase().includes(search.toLowerCase()))
  return (
    <div className="space-y-5">
      {role === 'member' && <p className="rounded-xl border border-brand-100 bg-brand-50 px-4 py-3 text-sm text-brand-700">Choose a trainer when creating or changing a membership.</p>}
      <div className="relative w-full sm:max-w-sm"><Search className="absolute left-3.5 top-3 text-slate-400" size={17} /><input className="input pl-10" placeholder="Search trainers" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
      {visible.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{visible.map((t) => <article key={t._id} className="card p-5"><div className="flex items-start justify-between"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-lg font-bold text-violet-700">{t.name?.[0] || 'T'}</span>{role === 'admin' && <StatusBadge active={t.is_active} />}</div><h3 className="mt-4 font-bold text-slate-900">{t.name}</h3>{role === 'admin' && <p className="mt-1 text-sm text-slate-400">{t.email}</p>}<div className="mt-5 border-t border-slate-100 pt-4"><span className="text-xs font-semibold uppercase tracking-wide text-slate-400">Active trainer</span></div></article>)}</div> : <div className="card"><EmptyState icon={UserRoundCheck} title="No trainers found" description="Adjust your search or check back later." /></div>}
    </div>
  )
}
