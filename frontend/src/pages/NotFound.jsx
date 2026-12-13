import { Dumbbell } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function NotFound() {
  return <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6"><div className="text-center"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600 text-white"><Dumbbell size={26} /></div><p className="mt-6 text-sm font-semibold text-brand-600">404 error</p><h1 className="mt-2 text-3xl font-bold">Page not found</h1><Link to="/dashboard" className="btn-primary mt-6">Back to dashboard</Link></div></main>
}
