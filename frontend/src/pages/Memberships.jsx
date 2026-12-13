import { useCallback, useEffect, useState } from 'react'
import { Check, CreditCard, Plus, RefreshCw, ShieldCheck, UserRoundCheck } from 'lucide-react'
import api from '../services/api'
import Loading from '../components/common/Loading'
import EmptyState from '../components/common/EmptyState'
import StatusBadge from '../components/common/StatusBadge'
import { errorMessage, formatCurrency, formatDate } from '../utils/format'

export default function Memberships() {
  const [memberships, setMemberships] = useState([])
  const [plans, setPlans] = useState([])
  const [trainers, setTrainers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [selectionOpen, setSelectionOpen] = useState(false)
  const [checkout, setCheckout] = useState(null)
  const [paymentMethod, setPaymentMethod] = useState('upi')
  const [processing, setProcessing] = useState(false)
  const [form, setForm] = useState({ plan_id: '', trainer_id: '' })

  const load = useCallback(async (showLoading = true) => {
    if (showLoading) {
      setLoading(true)
      setError('')
    }
    try {
      const [membershipRes, planRes, trainerRes] = await Promise.all([
        api.get('/memberships/my'),
        api.get('/plans'),
        api.get('/memberships/trainers'),
      ])
      setMemberships(membershipRes.data)
      setPlans(planRes.data)
      setTrainers(trainerRes.data)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load(false) }, [load])

  const continueToPayment = (event) => {
    event.preventDefault()
    const plan = plans.find((item) => item._id === form.plan_id)
    if (!plan) {
      setError('Choose a membership plan.')
      return
    }
    setError('')
    setSelectionOpen(false)
    setPaymentMethod('upi')
    setCheckout({ type: 'new', plan })
  }

  const renew = (membership) => {
    const planId = membership.plan_id?._id || membership.plan_id
    const plan = plans.find((item) => item._id === planId)
    if (!plan) {
      setError('The plan attached to this membership could not be found.')
      return
    }
    setError('')
    setPaymentMethod('upi')
    setCheckout({ type: 'renew', membership, plan })
  }

  const completeDemoPayment = async () => {
    if (!checkout) return
    setProcessing(true)
    setError('')
    try {
      if (checkout.type === 'new') {
        await api.post('/memberships', form)
      } else {
        await api.patch(`/memberships/${checkout.membership._id}/renew`)
      }
      setCheckout(null)
      setMessage('Demo payment successful. Your membership is active; no real payment was processed.')
      await load()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setProcessing(false)
    }
  }

  if (loading) return <Loading label="Loading memberships..." />
  const hasActive = memberships.some((membership) => membership.is_active && new Date(membership.end_date) >= new Date())

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <button className="btn-primary" disabled={hasActive} onClick={() => setSelectionOpen(true)}>
          <Plus size={17} />New membership
        </button>
      </div>
      {error && <div className="rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
      {message && <div className="rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</div>}

      {memberships.length ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {memberships.map((membership) => {
            const active = membership.is_active && new Date(membership.end_date) >= new Date()
            const planId = membership.plan_id?._id || membership.plan_id
            const trainerId = membership.trainer_id?._id || membership.trainer_id
            const plan = plans.find((item) => item._id === planId)
            const trainer = trainers.find((item) => item._id === trainerId)

            return (
              <article key={membership._id} className="card p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Membership</p>
                    <h3 className="mt-2 text-lg font-bold">{plan?.name || 'Membership plan'}</h3>
                  </div>
                  <StatusBadge active={active} label={active ? 'Active' : 'Expired'} />
                </div>
                <div className="mt-5 grid grid-cols-2 gap-4 border-y border-slate-100 py-4">
                  <div><p className="text-xs text-slate-400">Start date</p><p className="mt-1 text-sm font-semibold">{formatDate(membership.start_date)}</p></div>
                  <div><p className="text-xs text-slate-400">End date</p><p className="mt-1 text-sm font-semibold">{formatDate(membership.end_date)}</p></div>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <div><p className="text-xs text-slate-400">Trainer</p><p className="mt-1 text-sm font-semibold">{trainer?.name || 'Assigned trainer'}</p></div>
                  <button className="btn-secondary" onClick={() => renew(membership)}><RefreshCw size={16} />Renew</button>
                </div>
                {plan && <p className="mt-4 text-sm text-slate-500">{formatCurrency(plan.price)} / {plan.duration_months} months</p>}
              </article>
            )
          })}
        </div>
      ) : (
        <div className="card">
          <EmptyState
            icon={UserRoundCheck}
            title="No memberships yet"
            description="Choose a plan and trainer, then continue through the demo checkout."
            action={<button className="btn-primary" onClick={() => setSelectionOpen(true)}><Plus size={17} />Choose a plan</button>}
          />
        </div>
      )}

      {selectionOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <form onSubmit={continueToPayment} className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <h2 className="text-xl font-bold">Choose your membership</h2>
            <p className="mt-1 text-sm text-slate-500">Pick a plan and trainer to continue to checkout.</p>
            <div className="mt-5 space-y-4">
              <div>
                <label className="label">Membership plan</label>
                <select className="input" required value={form.plan_id} onChange={(event) => setForm({ ...form, plan_id: event.target.value })}>
                  <option value="">Select a plan</option>
                  {plans.map((plan) => <option key={plan._id} value={plan._id}>{plan.name} — {formatCurrency(plan.price)} / {plan.duration_months} mo</option>)}
                </select>
              </div>
              <div>
                <label className="label">Trainer</label>
                <select className="input" required value={form.trainer_id} onChange={(event) => setForm({ ...form, trainer_id: event.target.value })}>
                  <option value="">Select a trainer</option>
                  {trainers.map((trainer) => <option key={trainer._id} value={trainer._id}>{trainer.name}</option>)}
                </select>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" className="btn-secondary" onClick={() => setSelectionOpen(false)}>Cancel</button>
              <button className="btn-primary">Continue to payment</button>
            </div>
          </form>
        </div>
      )}

      {checkout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <section className="my-auto w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div><p className="text-xs font-semibold uppercase tracking-wide text-brand-600">Demo checkout</p><h2 className="mt-1 text-xl font-bold">Complete your subscription</h2></div>
              <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600"><ShieldCheck size={20} /></div>
            </div>
            <div className="mt-5 rounded-xl bg-slate-50 p-4">
              <div className="flex justify-between gap-4"><div><p className="font-semibold">{checkout.plan.name}</p><p className="mt-1 text-sm text-slate-500">{checkout.plan.duration_months} month subscription{checkout.type === 'renew' ? ' renewal' : ''}</p></div><p className="font-bold">{formatCurrency(checkout.plan.price)}</p></div>
              <div className="mt-4 flex justify-between border-t border-slate-200 pt-3 text-sm"><span className="text-slate-500">Total</span><strong className="text-lg">{formatCurrency(checkout.plan.price)}</strong></div>
            </div>
            <p className="mt-5 text-sm font-semibold text-slate-700">Select a demo payment method</p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {[
                ['upi', 'UPI'],
                ['card', 'Card'],
                ['netbanking', 'Net banking'],
              ].map(([value, label]) => (
                <button key={value} type="button" onClick={() => setPaymentMethod(value)} className={`rounded-xl border px-3 py-3 text-sm font-semibold transition ${paymentMethod === value ? 'border-brand-500 bg-brand-50 text-brand-700 ring-2 ring-brand-100' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
                  {label}
                </button>
              ))}
            </div>
            <p className="mt-4 rounded-lg border border-amber-100 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">
              Prototype only: no money is collected and no payment provider is contacted. Continuing activates the demo membership.
            </p>
            <div className="mt-5 flex flex-col-reverse justify-end gap-3 sm:flex-row">
              <button type="button" className="btn-secondary" disabled={processing} onClick={() => setCheckout(null)}>Cancel</button>
              <button type="button" className="btn-primary" disabled={processing} onClick={completeDemoPayment}>
                {processing ? 'Activating membership...' : <><CreditCard size={16} /><span>Pay {formatCurrency(checkout.plan.price)} (Demo)</span><Check size={16} /></>}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
