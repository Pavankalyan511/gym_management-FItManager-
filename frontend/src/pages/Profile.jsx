import { LogOut, ShieldCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Profile() {
  const { role, profile, logout } = useAuth()
  const navigate = useNavigate()
  const signOut = () => { logout(); navigate('/login') }
  return (
    <div className="max-w-2xl">
      <section className="card p-6">
        <div className="flex items-center gap-4"><span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-100 text-2xl font-bold text-brand-700">{(profile?.name || role || 'U')[0].toUpperCase()}</span><div><h2 className="text-xl font-bold">{profile?.name || 'FitManager User'}</h2><p className="mt-1 flex items-center gap-1.5 text-sm capitalize text-slate-500"><ShieldCheck size={15} />{role}</p></div></div>
        <dl className="mt-6 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2"><div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">Name</dt><dd className="mt-1 text-sm font-semibold">{profile?.name || 'Loading profile...'}</dd></div><div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">Email</dt><dd className="mt-1 text-sm font-semibold">{profile?.email || 'Loading profile...'}</dd></div><div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">Role</dt><dd className="mt-1 text-sm font-semibold capitalize">{role}</dd></div><div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">Account status</dt><dd className="mt-1 text-sm font-semibold">{profile?.is_active ? 'Active' : 'Not available'}</dd></div><div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">Member since</dt><dd className="mt-1 text-sm font-semibold">{profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString() : '—'}</dd></div></dl>
        <button onClick={signOut} className="mt-6 inline-flex items-center gap-2 rounded-xl border border-rose-100 px-4 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-50"><LogOut size={16} />Sign out</button>
      </section>
    </div>
  )
}
