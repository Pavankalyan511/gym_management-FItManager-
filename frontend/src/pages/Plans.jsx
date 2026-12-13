import { useEffect, useState } from 'react'
import { Pencil, Plus, Trash2, Dumbbell } from 'lucide-react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import Loading from '../components/common/Loading'
import EmptyState from '../components/common/EmptyState'
import { errorMessage, formatCurrency } from '../utils/format'

export default function Plans() {
  const { role } = useAuth()
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({ name: '', duration_months: '', price: '', description: '' })

  const load = async () => {
    setLoading(true)
    try { const { data } = await api.get('/plans'); setPlans(data) } catch (err) { setError(errorMessage(err)) } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  const openCreate = () => { setForm({ name: '', duration_months: '', price: '', description: '' }); setModal('create') }
  const openEdit = (plan) => { setForm({ name: plan.name, duration_months: plan.duration_months, price: plan.price, description: plan.description }); setModal(plan) }

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    try {
      if (modal === 'create') await api.post('/plans', { ...form, duration_months: Number(form.duration_months), price: Number(form.price) })
      else await api.put(`/plans/${modal._id}`, { ...form, duration_months: Number(form.duration_months), price: Number(form.price) })
      setModal(null); setMessage(modal === 'create' ? 'Plan created successfully.' : 'Plan updated successfully.'); load()
    } catch (err) { setError(errorMessage(err)) }
  }

  const remove = async (plan) => {
    if (!window.confirm(`Delete "${plan.name}"?`)) return
    try { await api.delete(`/plans/${plan._id}`); setPlans(plans.filter((p) => p._id !== plan._id)); setMessage('Plan deleted successfully.') } catch (err) { setError(errorMessage(err)) }
  }

  if (loading) return <Loading label="Loading plans..." />
  return (
    <div className="space-y-5">
      {role === 'admin' && <div className="flex justify-end"><button className="btn-primary" onClick={openCreate}><Plus size={17} />New plan</button></div>}
      {error && <div className="rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
      {message && <div className="rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</div>}
      {plans.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{plans.map((plan) => <article key={plan._id} className="card overflow-hidden"><div className="h-1.5 bg-gradient-to-r from-brand-600 to-violet-500" /><div className="p-5"><div className="flex items-start justify-between"><span className="rounded-xl bg-brand-50 p-3 text-brand-600"><Dumbbell size={20} /></span>{role === 'admin' && <div className="flex gap-1"><button className="rounded-lg p-2 text-slate-400 hover:bg-slate-50 hover:text-brand-600" onClick={() => openEdit(plan)}><Pencil size={16} /></button><button className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600" onClick={() => remove(plan)}><Trash2 size={16} /></button></div>}</div><h3 className="mt-5 text-lg font-bold">{plan.name}</h3><p className="mt-2 min-h-10 text-sm text-slate-500">{plan.description}</p><div className="mt-5 flex items-end justify-between border-t border-slate-100 pt-4"><div><p className="text-2xl font-bold text-slate-900">{formatCurrency(plan.price)}</p><p className="text-xs text-slate-400">for {plan.duration_months} month{plan.duration_months === 1 ? '' : 's'}</p></div></div></div></article>)}</div> : <div className="card"><EmptyState icon={Dumbbell} title="No plans available" description="Membership plans will appear here." /></div>}
      {modal && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"><form onSubmit={submit} className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"><h2 className="text-xl font-bold">{modal === 'create' ? 'Create membership plan' : 'Edit membership plan'}</h2><div className="mt-5 grid gap-4 sm:grid-cols-2"><div className="sm:col-span-2"><label className="label">Plan name</label><input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div><div><label className="label">Duration (months)</label><input type="number" min="1" className="input" required value={form.duration_months} onChange={(e) => setForm({ ...form, duration_months: e.target.value })} /></div><div><label className="label">Price</label><input type="number" min="0" step="0.01" className="input" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></div><div className="sm:col-span-2"><label className="label">Description</label><textarea className="input min-h-24" required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div></div><div className="mt-6 flex justify-end gap-3"><button type="button" className="btn-secondary" onClick={() => setModal(null)}>Cancel</button><button className="btn-primary">{modal === 'create' ? 'Create plan' : 'Save changes'}</button></div></form></div>}
    </div>
  )
}
