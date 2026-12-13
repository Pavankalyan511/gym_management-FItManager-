import { useState } from 'react'
import { Bell, CalendarClock, Info, UserRound } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import { errorMessage } from '../../utils/format'

export default function NotificationCenter() {
  const { role } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [items, setItems] = useState([])

  const toggle = async () => {
    if (open) {
      setOpen(false)
      return
    }

    setOpen(true)
    setLoading(true)
    setError('')
    try {
      if (role === 'member') {
        const { data: memberships } = await api.get('/memberships/my')
        const active = memberships.find(
          (membership) => membership.is_active && new Date(membership.end_date) >= new Date(),
        )
        if (!active) {
          setItems([{ icon: Info, text: 'Choose a plan to activate your membership and unlock member features.', path: '/memberships' }])
        } else {
          const expiry = new Date(active.end_date)
          const daysUntilExpiry = Math.ceil((expiry.getTime() - Date.now()) / 86400000)
          const notifications = []
          if (daysUntilExpiry <= 7) {
            notifications.push({
              icon: CalendarClock,
              text: daysUntilExpiry < 1 ? 'Your membership expires today.' : `Your membership expires in ${daysUntilExpiry} day${daysUntilExpiry === 1 ? '' : 's'}.`,
              path: '/memberships',
            })
          }
          const { data: requests } = await api.get('/memberships/trainer-change-requests/my')
          if (requests.some((request) => request.status === 'pending')) {
            notifications.push({
              icon: UserRound,
              text: 'You have a trainer-change request waiting for review.',
              path: '/trainer-requests',
            })
          }
          setItems(notifications)
        }
      } else {
        setItems([])
      }
    } catch (requestError) {
      setError(errorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative">
      <button aria-label="Notifications" aria-expanded={open} onClick={toggle} className="relative rounded-xl border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-50">
        <Bell size={18} />
        {items.length > 0 && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500" />}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
          <div className="border-b border-slate-100 px-4 py-3">
            <h2 className="text-sm font-bold text-slate-900">Notifications</h2>
            <p className="mt-0.5 text-xs text-slate-400">Membership updates and reminders</p>
          </div>
          <div className="max-h-80 overflow-y-auto p-2">
            {loading ? <p className="p-4 text-sm text-slate-500">Checking for updates...</p> : null}
            {error ? <p className="m-2 rounded-lg bg-rose-50 p-3 text-xs text-rose-700">{error}</p> : null}
            {!loading && !error && items.length === 0 && (
              <p className="p-4 text-sm text-slate-500">
                {role === 'member' ? 'You’re all caught up.' : 'No notifications are available for this role yet.'}
              </p>
            )}
            {!loading && !error && items.map((item, index) => {
              const Icon = item.icon
              return (
                <button key={`${item.path}-${index}`} onClick={() => { setOpen(false); navigate(item.path) }} className="flex w-full items-start gap-3 rounded-xl p-3 text-left hover:bg-slate-50">
                  <span className="rounded-lg bg-brand-50 p-2 text-brand-600"><Icon size={16} /></span>
                  <span className="text-sm leading-5 text-slate-700">{item.text}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
