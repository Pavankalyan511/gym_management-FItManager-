import { useEffect, useState } from 'react'
import { Link, Outlet } from 'react-router-dom'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import Loading from '../components/common/Loading'
import { errorMessage } from '../utils/format'

export default function MembershipRequiredRoute() {
  const { role } = useAuth()
  const [status, setStatus] = useState(role === 'member' ? 'loading' : 'active')
  const [error, setError] = useState('')

  useEffect(() => {
    if (role !== 'member') return undefined

    let active = true
    api.get('/memberships/my')
      .then(({ data }) => {
        if (!active) return
        const hasActiveMembership = data.some(
          (membership) => membership.is_active && new Date(membership.end_date) >= new Date(),
        )
        setStatus(hasActiveMembership ? 'active' : 'inactive')
      })
      .catch((requestError) => {
        if (!active) return
        setError(errorMessage(requestError))
        setStatus('error')
      })

    return () => { active = false }
  }, [role])

  if (status === 'loading') return <Loading label="Checking membership access..." />
  if (status === 'active') return <Outlet />
  if (status === 'error') {
    return <div className="rounded-2xl border border-rose-100 bg-rose-50 p-5 text-sm text-rose-700">{error}</div>
  }

  return (
    <section className="card mx-auto max-w-2xl p-8 text-center">
      <h2 className="text-xl font-bold text-slate-900">Membership required</h2>
      <p className="mt-2 text-sm leading-6 text-slate-500">
        Activate a membership to access attendance and trainer-change requests. Plans are available to browse before subscribing.
      </p>
      <Link to="/memberships" className="btn-primary mt-5">View membership plans</Link>
    </section>
  )
}
