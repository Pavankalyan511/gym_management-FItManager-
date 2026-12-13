import { useEffect, useState } from 'react'
import { Activity, CalendarCheck } from 'lucide-react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import Loading from '../components/common/Loading'
import EmptyState from '../components/common/EmptyState'
import StatusBadge from '../components/common/StatusBadge'
import { errorMessage, formatDate } from '../utils/format'

export default function Attendance() {
  const { role } = useAuth()
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')

  const load = async (filters = {}) => {
    setLoading(true)
    setError('')
    try {
      let response
      if (role === 'admin') {
        response = await api.get('/attendance', { params: filters })
      } else if (role === 'trainer') {
        response = await api.get('/trainer/attendance')
      } else {
        response = await api.get('/attendance/my')
      }
      setRecords(response.data)
    } catch (err) { setError(errorMessage(err)) } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [role])

  const filter = () => {
    load({ start_date: start || undefined, end_date: end || undefined })
  }
  const checkIn = async () => {
    setError('')
    try { await api.post('/attendance'); setMessage('Check-in recorded successfully.'); load() } catch (err) { setError(errorMessage(err)) }
  }

  if (loading) return <Loading label="Loading attendance..." />
  return (
    <div className="space-y-5">
      {role === 'member' && <div className="flex justify-end"><button className="btn-primary" onClick={checkIn}><CalendarCheck size={17} />Check in today</button></div>}
      {role === 'admin' && <form onSubmit={(e) => { e.preventDefault(); filter(e) }} className="flex flex-col gap-3 sm:flex-row"><div><label className="label">Start date</label><input type="date" className="input" value={start} onChange={(e) => setStart(e.target.value)} /></div><div><label className="label">End date</label><input type="date" className="input" value={end} onChange={(e) => setEnd(e.target.value)} /></div><div className="flex items-end"><button className="btn-secondary h-[42px]">Apply filter</button></div></form>}
      {error && <div className="rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
      {message && <div className="rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</div>}
      {records.length ? <div className="table-wrap"><table className="table"><thead><tr><th>Member</th><th>Checked in</th><th>Status</th></tr></thead><tbody>{records.map((record) => {
        const member = record.member_id?.name || record.member_id
        const checked = record.checked_in_at || record.check_in
        return <tr key={record.id || record._id}><td><div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><Activity size={17} /></span><span className="font-semibold text-slate-900">{typeof member === 'object' ? member : (member || 'Member')}</span></div></td><td>{formatDate(checked)}</td><td><StatusBadge active label="Present" /></td></tr>
      })}</tbody></table></div> : <div className="card"><EmptyState icon={Activity} title="No attendance records" description="Attendance check-ins will appear here." /></div>}
    </div>
  )
}
