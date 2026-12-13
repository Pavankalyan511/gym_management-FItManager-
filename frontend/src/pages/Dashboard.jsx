import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Activity, Dumbbell, UserRound, UserRoundCheck, Users } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import StatCard from '../components/common/StatCard'
import Loading from '../components/common/Loading'
import EmptyState from '../components/common/EmptyState'
import { errorMessage, formatDate } from '../utils/format'

export default function Dashboard() {
  const { role } = useAuth()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    const load = async () => {
      setLoading(true)
      setError('')
      try {
        if (role === 'admin') {
          const [users, plans, attendance, daily] = await Promise.all([
            api.get('/admin/users'),
            api.get('/plans'),
            api.get('/attendance'),
            api.get('/attendance/reports/daily'),
          ])
          if (active) setData({ users: users.data, plans: plans.data, attendance: attendance.data, daily: daily.data })
        } else if (role === 'trainer') {
          const [dashboard, members, attendance] = await Promise.all([
            api.get('/trainer'),
            api.get('/trainer/members'),
            api.get('/trainer/attendance'),
          ])
          if (active) setData({ dashboard: dashboard.data, members: members.data, attendance: attendance.data })
        } else {
          const [memberships, trainers, plans] = await Promise.all([
            api.get('/memberships/my'),
            api.get('/memberships/trainers'),
            api.get('/plans'),
          ])
          const hasActiveMembership = memberships.data.some(
            (membership) => membership.is_active && new Date(membership.end_date) >= new Date(),
          )
          const attendance = hasActiveMembership
            ? await api.get('/attendance/my')
            : { data: [] }
          if (active) {
            setData({
              memberships: memberships.data,
              attendance: attendance.data,
              trainers: trainers.data,
              plans: plans.data,
            })
          }
        }
      } catch (err) {
        if (active) setError(errorMessage(err, 'Unable to load dashboard'))
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => { active = false }
  }, [role])

  if (loading) return <Loading label="Preparing dashboard..." />
  if (error) return <div className="rounded-2xl border border-rose-100 bg-rose-50 p-5 text-sm text-rose-700">{error}</div>

  if (role === 'trainer') {
    const d = data.dashboard
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard title="Assigned Members" value={d.total_members} icon={Users} tone="indigo" />
          <StatCard title="Active Memberships" value={d.active_memberships} icon={UserRoundCheck} tone="emerald" />
          <StatCard title="Total Check-ins" value={d.total_checkins} icon={Activity} tone="violet" />
        </div>
        <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
          <section className="card p-5"><h2 className="text-base font-semibold">Assigned Members</h2>
            {data.members.length ? <div className="mt-4 space-y-3">{data.members.slice(0, 6).map((m) => <div key={m._id} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3"><div><p className="text-sm font-semibold">{m.member_id?.name || 'Member'}</p><p className="text-xs text-slate-400">{m.member_id?.email}</p></div><span className="text-xs text-slate-500">{m.plan_id?.name}</span></div>)}</div> : <EmptyState title="No assigned members" description="Active assignments will appear here." />}
          </section>
          <section className="card p-5"><h2 className="text-base font-semibold">Recent Attendance</h2>
            {data.attendance.length ? <div className="mt-4 space-y-3">{data.attendance.slice(0, 6).map((a) => <div key={a._id} className="flex justify-between rounded-xl border border-slate-100 px-4 py-3"><div><p className="text-sm font-semibold">{a.member_id?.name || 'Member'}</p><p className="text-xs text-slate-400">{formatDate(a.check_in)}</p></div></div>)}</div> : <EmptyState title="No attendance" description="Check-ins from assigned members will appear here." />}
          </section>
        </div>
      </div>
    )
  }

  if (role === 'member') {
    const active = data.memberships.find((m) => m.is_active && new Date(m.end_date) >= new Date())
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard title="Memberships" value={data.memberships.length} icon={UserRoundCheck} tone="indigo" />
          <StatCard title="Check-ins" value={data.attendance.length} icon={Activity} tone="emerald" />
          <StatCard title="Available Trainers" value={data.trainers.length} icon={UserRound} tone="violet" />
          <StatCard title="Plans" value={data.plans.length} icon={Dumbbell} tone="amber" />
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="card p-5">
            <div className="flex items-center justify-between"><h2 className="text-base font-semibold">My Membership</h2><button className="text-sm font-semibold text-brand-600" onClick={() => navigate('/memberships')}>View all</button></div>
            {active ? <div className="mt-5 rounded-2xl bg-navy p-5 text-white"><p className="text-xs text-slate-400">ACTIVE MEMBERSHIP</p><p className="mt-2 text-xl font-bold">FitManager Membership</p><div className="mt-5 flex justify-between text-sm"><span className="text-slate-400">Ends</span><strong>{formatDate(active.end_date)}</strong></div></div> : <EmptyState title="No active membership" description="Choose a plan and trainer to get started." action={<button className="btn-primary" onClick={() => navigate('/memberships')}>Browse plans</button>} />}
          </section>
          <section className="card p-5">
            <div className="flex items-center justify-between"><h2 className="text-base font-semibold">Recent Attendance</h2><button className="text-sm font-semibold text-brand-600" onClick={() => navigate('/attendance')}>View history</button></div>
            {data.attendance.length ? <div className="mt-4 space-y-3">{data.attendance.slice(0, 5).map((a) => <div key={a.id} className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-3"><span className="text-sm font-medium">Gym check-in</span><span className="text-xs text-slate-400">{formatDate(a.checked_in_at)}</span></div>)}</div> : <EmptyState title="No check-ins yet" description="Check in once you have an active membership." />}
          </section>
        </div>
      </div>
    )
  }

  const members = data.users.filter((u) => u.role === 'member')
  const trainers = data.users.filter((u) => u.role === 'trainer')
  const activeMembers = members.filter((u) => u.is_active)
  const chartData = data.daily.slice(-14).map((item) => ({ date: item.date.slice(5), checkins: item.total_checkins }))
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Members" value={members.length} icon={Users} tone="indigo" />
        <StatCard title="Active Members" value={activeMembers.length} icon={UserRoundCheck} tone="emerald" />
        <StatCard title="Total Trainers" value={trainers.length} icon={UserRound} tone="violet" />
        <StatCard title="Membership Plans" value={data.plans.length} icon={Dumbbell} tone="amber" />
      </div>
      <section className="card p-5">
        <div className="flex items-center justify-between"><div><h2 className="text-base font-semibold">Attendance Trend</h2><p className="mt-1 text-xs text-slate-400">Daily check-ins</p></div></div>
        {chartData.length ? <div className="mt-5 h-72"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData}><defs><linearGradient id="colorCheckins" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#6366f1" stopOpacity={0.25}/><stop offset="95%" stopColor="#6366f1" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" /><XAxis dataKey="date" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} /><Tooltip /><Area type="monotone" dataKey="checkins" stroke="#6366f1" strokeWidth={3} fill="url(#colorCheckins)" /></AreaChart></ResponsiveContainer></div> : <EmptyState title="No attendance data" description="Daily reports will appear after members check in." />}
      </section>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-5"><div className="flex items-center justify-between"><h2 className="text-base font-semibold">Recent Members</h2><button className="text-sm font-semibold text-brand-600" onClick={() => navigate('/members')}>View all</button></div><div className="mt-4 space-y-3">{members.slice(0, 5).map((u) => <div key={u._id} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3"><div><p className="text-sm font-semibold">{u.name}</p><p className="text-xs text-slate-400">{u.email}</p></div><span className={`h-2 w-2 rounded-full ${u.is_active ? 'bg-emerald-500' : 'bg-slate-300'}`} /></div>)}{!members.length && <EmptyState title="No members" />}</div></section>
        <section className="card p-5"><div className="flex items-center justify-between"><h2 className="text-base font-semibold">Recent Attendance</h2><button className="text-sm font-semibold text-brand-600" onClick={() => navigate('/attendance')}>View all</button></div><div className="mt-4 space-y-3">{data.attendance.slice(0, 5).map((a) => <div key={a.id} className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-3"><span className="text-sm font-medium">{a.member_id}</span><span className="text-xs text-slate-400">{formatDate(a.checked_in_at)}</span></div>)}{!data.attendance.length && <EmptyState title="No attendance" />}</div></section>
      </div>
    </div>
  )
}
