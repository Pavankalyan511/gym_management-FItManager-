import { useEffect, useState } from 'react'
import { Send, UserRound } from 'lucide-react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import Loading from '../components/common/Loading'
import EmptyState from '../components/common/EmptyState'
import StatusBadge from '../components/common/StatusBadge'
import { errorMessage, formatDate } from '../utils/format'

export default function TrainerRequests() {
  const { role } = useAuth()
  const [requests, setRequests] = useState([])
  const [memberships, setMemberships] = useState([])
  const [trainers, setTrainers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [modal, setModal] = useState(false)
  const [membershipId, setMembershipId] = useState('')
  const [trainerId, setTrainerId] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        if (role === 'member') {
          const [requestRes, membershipRes, trainerRes] = await Promise.all([
            api.get('/memberships/trainer-change-requests/my'),
            api.get('/memberships/my'),
            api.get('/memberships/trainers'),
          ])
          setRequests(requestRes.data); setMemberships(membershipRes.data); setTrainers(trainerRes.data)
        }
      } catch (err) { setError(errorMessage(err)) } finally { setLoading(false) }
    }
    load()
  }, [role])

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    try {
      await api.post(`/memberships/${membershipId}/trainer-change-requests`, { requested_trainer_id: trainerId })
      setModal(false); setMembershipId(''); setTrainerId(''); setMessage('Trainer change request submitted.')
      const { data } = await api.get('/memberships/trainer-change-requests/my')
      setRequests(data)
    } catch (err) { setError(errorMessage(err)) }
  }

  if (loading) return <Loading label="Loading trainer requests..." />
  if (role === 'admin') return (
    <div className="card">
      <EmptyState icon={UserRound} title="Request review endpoint unavailable" description="The backend supports approving and rejecting a request by ID, but does not provide an admin endpoint to list pending trainer-change requests." />
    </div>
  )
  if (role !== 'member') return <div className="card"><EmptyState icon={UserRound} title="Member feature" description="Trainer change requests are available to member accounts." /></div>

  const activeMemberships = memberships.filter((m) => m.is_active && new Date(m.end_date) >= new Date())
  return (
    <div className="space-y-5">
      <div className="flex justify-end"><button className="btn-primary" disabled={!activeMemberships.length} onClick={() => setModal(true)}><Send size={17} />New request</button></div>
      {error && <div className="rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
      {message && <div className="rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</div>}
      {requests.length ? <div className="grid gap-4 lg:grid-cols-2">{requests.map((request) => <article key={request._id} className="card p-5"><div className="flex items-start justify-between"><div><p className="text-xs text-slate-400">Submitted {formatDate(request.createdAt)}</p><h3 className="mt-2 font-bold">Trainer change</h3></div><StatusBadge active={request.status === 'approved'} label={request.status} /></div><div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4"><div><p className="text-xs text-slate-400">Current trainer</p><p className="mt-1 text-sm font-semibold">{request.current_trainer_id?.name || 'Trainer'}</p></div><div><p className="text-xs text-slate-400">Requested trainer</p><p className="mt-1 text-sm font-semibold">{request.requested_trainer_id?.name || 'Trainer'}</p></div></div></article>)}</div> : <div className="card"><EmptyState icon={UserRound} title="No trainer change requests" description="Submit a request when you want to change your assigned trainer." /></div>}
      {modal && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"><form onSubmit={submit} className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"><h2 className="text-xl font-bold">Request a trainer change</h2><div className="mt-5 space-y-4"><div><label className="label">Membership</label><select className="input" required value={membershipId} onChange={(e) => setMembershipId(e.target.value)}><option value="">Select membership</option>{activeMemberships.map((m) => <option key={m._id} value={m._id}>Membership ending {formatDate(m.end_date)}</option>)}</select></div><div><label className="label">Requested trainer</label><select className="input" required value={trainerId} onChange={(e) => setTrainerId(e.target.value)}><option value="">Select trainer</option>{trainers.map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}</select></div></div><div className="mt-6 flex justify-end gap-3"><button type="button" className="btn-secondary" onClick={() => setModal(false)}>Cancel</button><button className="btn-primary">Submit request</button></div></form></div>}
    </div>
  )
}
