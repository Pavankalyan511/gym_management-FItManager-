import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Activity, ChevronLeft, ChevronRight, CreditCard, Dumbbell, LayoutDashboard,
  LogOut, Menu, Settings, UserRound, Users, UserRoundCheck, X,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import NotificationCenter from './NotificationCenter'

const navByRole = {
  admin: [
    ['Dashboard', '/dashboard', LayoutDashboard],
    ['Members', '/members', Users],
    ['Trainers', '/trainers', UserRoundCheck],
    ['Plans', '/plans', Dumbbell],
    ['Attendance', '/attendance', Activity],
    ['Trainer Requests', '/trainer-requests', UserRound],
  ],
  trainer: [
    ['Dashboard', '/dashboard', LayoutDashboard],
    ['My Members', '/trainers', Users],
    ['Attendance', '/attendance', Activity],
  ],
  member: [
    ['Dashboard', '/dashboard', LayoutDashboard],
    ['My Membership', '/memberships', CreditCard],
    ['Plans', '/plans', Dumbbell],
    ['Find a Trainer', '/trainers', UserRoundCheck],
    ['Attendance', '/attendance', Activity],
    ['Trainer Requests', '/trainer-requests', UserRound],
  ],
}

export default function DashboardLayout() {
  const { role, profile, logout } = useAuth()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const nav = navByRole[role] || navByRole.member

  useEffect(() => setMobileOpen(false), [location.pathname])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-20 items-center justify-between px-5">
        <button type="button" className="flex items-center gap-3" onClick={() => navigate('/dashboard')}>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white shadow-lg shadow-brand-600/20">
            <Dumbbell size={21} />
          </div>
          {(!collapsed || mobileOpen) && <span className="text-lg font-bold tracking-tight text-white">FitManager</span>}
        </button>
        {mobileOpen && <button className="text-slate-400" onClick={() => setMobileOpen(false)}><X size={20} /></button>}
      </div>
      <nav className="mt-4 flex-1 space-y-1 px-3">
        {nav.map(([label, path, Icon]) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) => `flex items-center rounded-xl px-3 py-3 text-sm font-medium transition ${isActive ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/20' : 'text-slate-400 hover:bg-white/5 hover:text-white'} ${collapsed && !mobileOpen ? 'justify-center' : 'gap-3'}`}
            title={collapsed ? label : undefined}
          >
            <Icon size={19} className="shrink-0" />
            {(!collapsed || mobileOpen) && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-white/10 p-3">
        <NavLink to="/settings" className={`flex rounded-xl px-3 py-3 text-sm text-slate-400 hover:bg-white/5 hover:text-white ${collapsed && !mobileOpen ? 'justify-center' : 'items-center gap-3'}`}>
          <Settings size={19} /><span className={collapsed && !mobileOpen ? 'hidden' : ''}>Settings</span>
        </NavLink>
      </div>
    </div>
  )

  const title = nav.find(([, path]) => path === location.pathname)?.[0]
    || ({ '/profile': 'Profile', '/settings': 'Settings' }[location.pathname] || 'Dashboard')

  return (
    <div className="min-h-screen bg-slate-50">
      <aside className={`fixed inset-y-0 left-0 z-40 hidden bg-navy transition-all duration-300 lg:block ${collapsed ? 'w-20' : 'w-64'}`}>
        {sidebar}
        <button onClick={() => setCollapsed(!collapsed)} className="absolute -right-3 top-24 flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm">
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button aria-label="Close navigation" className="absolute inset-0 bg-slate-950/50" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-navy">{sidebar}</aside>
        </div>
      )}
      <div className={`transition-all duration-300 ${collapsed ? 'lg:pl-20' : 'lg:pl-64'}`}>
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur lg:px-8">
          <div className="flex items-center gap-3">
            <button className="rounded-xl border border-slate-200 p-2 text-slate-600 lg:hidden" onClick={() => setMobileOpen(true)}><Menu size={20} /></button>
            <div>
              <p className="text-xs font-medium text-slate-400">FitManager / {title}</p>
              <h1 className="mt-0.5 text-xl font-bold text-slate-900">{title}</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <NotificationCenter />
            <div className="relative">
              <button onClick={() => setProfileOpen(!profileOpen)} className="flex items-center gap-2 rounded-xl border border-slate-200 p-1.5 pr-3 text-left">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-100 text-sm font-bold text-brand-700">{(profile?.name || role || 'U')[0].toUpperCase()}</span>
                <span className="hidden sm:block"><span className="block text-xs font-semibold text-slate-800">{profile?.name || role}</span><span className="block text-[10px] capitalize text-slate-400">{role}</span></span>
              </button>
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                  <button onClick={() => navigate('/profile')} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"><UserRound size={16} />Profile</button>
                  <button onClick={handleLogout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-rose-600 hover:bg-rose-50"><LogOut size={16} />Sign out</button>
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-[1600px] p-4 sm:p-6 lg:p-8"><Outlet /></main>
      </div>
    </div>
  )
}
