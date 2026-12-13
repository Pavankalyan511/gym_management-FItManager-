import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Dumbbell, Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import { errorMessage } from '../utils/format'

export default function Login() {
  const { token, login } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState('login')
  const [showPassword, setShowPassword] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (token) return <Navigate to="/dashboard" replace />

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (!form.email || !form.password || (mode === 'register' && form.name.length < 2)) {
      setError('Complete all fields with valid values.')
      return
    }
    setLoading(true)
    try {
      if (mode === 'register') {
        await api.post('/auth/register', { name: form.name, email: form.email, password: form.password, role: 'member' })
      }
      const { data } = await api.post('/auth/login', { email: form.email, password: form.password })
      login(data.access_token)
      navigate('/dashboard')
    } catch (err) {
      setError(errorMessage(err, 'Unable to authenticate'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="grid min-h-screen lg:grid-cols-[1.1fr_0.9fr]">
      <section className="relative hidden overflow-hidden bg-navy lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(99,102,241,.28),transparent_35%),radial-gradient(circle_at_80%_80%,rgba(139,92,246,.18),transparent_30%)]" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <div className="flex items-center gap-3 text-white"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600"><Dumbbell size={23} /></div><span className="text-xl font-bold">FitManager</span></div>
          <div className="max-w-xl">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-brand-100">Gym management, simplified</p>
            <h1 className="text-5xl font-bold leading-tight text-white">Build stronger habits. Run smarter operations.</h1>
            <p className="mt-6 max-w-lg text-lg leading-8 text-slate-300">Manage members, trainers, memberships and attendance from one polished workspace.</p>
          </div>
          <p className="text-sm text-slate-500">Secure role-based access for every fitness team.</p>
        </div>
      </section>
      <section className="flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white"><Dumbbell size={21} /></div><span className="text-lg font-bold">FitManager</span></div>
          <p className="text-sm font-semibold text-brand-600">{mode === 'login' ? 'Welcome back' : 'Create your account'}</p>
          <h2 className="mt-2 text-3xl font-bold text-slate-900">{mode === 'login' ? 'Sign in to your workspace' : 'Join FitManager'}</h2>
          <p className="mt-2 text-sm text-slate-500">{mode === 'login' ? 'Enter your credentials to continue.' : 'Register a new member account.'}</p>
          <form onSubmit={submit} className="mt-8 space-y-5">
            {mode === 'register' && (
              <div><label className="label">Full name</label><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Alex Morgan" /></div>
            )}
            <div><label className="label">Email address</label><div className="relative"><Mail className="absolute left-3.5 top-3 text-slate-400" size={17} /><input type="email" className="input pl-10" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></div></div>
            <div><label className="label">Password</label><div className="relative"><LockKeyhole className="absolute left-3.5 top-3 text-slate-400" size={17} /><input type={showPassword ? 'text' : 'password'} className="input px-10" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="At least 8 characters" /><button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-3 text-slate-400">{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></div>
            {error && <div className="rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
            <button className="btn-primary w-full py-3" disabled={loading}>{loading ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create member account'}</button>
          </form>
          <button type="button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError('') }} className="mt-6 w-full text-sm font-medium text-slate-500">
            {mode === 'login' ? 'New member? ' : 'Already have an account? '}<span className="text-brand-600">{mode === 'login' ? 'Create an account' : 'Sign in'}</span>
          </button>
        </div>
      </section>
    </main>
  )
}
