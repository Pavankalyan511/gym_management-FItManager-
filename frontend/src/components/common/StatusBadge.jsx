export default function StatusBadge({ active, label }) {
  const text = label || (active ? 'Active' : 'Inactive')
  const isPositive = active || ['active', 'approved', 'present'].includes(String(text).toLowerCase())
  const isPending = String(text).toLowerCase() === 'pending'
  const color = isPositive
    ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/10'
    : isPending
      ? 'bg-amber-50 text-amber-700 ring-amber-600/10'
      : 'bg-slate-100 text-slate-600 ring-slate-500/10'
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${color}`}>{text}</span>
}
