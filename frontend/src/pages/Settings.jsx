import { useState } from 'react'
import { KeyRound, Save, UserRound } from 'lucide-react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import { errorMessage } from '../utils/format'

export default function SettingsPage() {
  const { profile, updateProfile } = useAuth()
  const [name, setName] = useState(null)
  const displayedName = name ?? profile?.name ?? ''
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [profileMessage, setProfileMessage] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [profileError, setProfileError] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)

  const saveName = async (event) => {
    event.preventDefault()
    setProfileError('')
    setProfileMessage('')
    setSavingProfile(true)
    try {
      const { data } = await api.patch('/auth/me', { name: displayedName })
      updateProfile(data)
      setProfileMessage('Your profile name was updated.')
    } catch (error) {
      setProfileError(errorMessage(error))
    } finally {
      setSavingProfile(false)
    }
  }

  const changePassword = async (event) => {
    event.preventDefault()
    setPasswordError('')
    setPasswordMessage('')
    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.')
      return
    }

    setSavingPassword(true)
    try {
      const { data } = await api.patch('/auth/me', {
        current_password: currentPassword,
        new_password: newPassword,
      })
      updateProfile(data)
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setPasswordMessage('Your password was changed.')
    } catch (error) {
      setPasswordError(errorMessage(error))
    } finally {
      setSavingPassword(false)
    }
  }

  return (
    <div className="max-w-3xl space-y-5">
      <section className="card p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-brand-50 p-3 text-brand-600"><UserRound size={20} /></div>
          <div><h2 className="font-bold">Account details</h2><p className="mt-1 text-sm text-slate-500">Update the name shown across FitManager.</p></div>
        </div>
        <form onSubmit={saveName} className="mt-6 space-y-4">
          <div>
            <label className="label" htmlFor="settings-name">Full name</label>
            <input id="settings-name" className="input" minLength={2} maxLength={100} required value={displayedName} onChange={(event) => setName(event.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="settings-email">Email address</label>
            <input id="settings-email" className="input bg-slate-50 text-slate-500" value={profile?.email || ''} readOnly />
            <p className="mt-1 text-xs text-slate-400">Email changes are not currently supported.</p>
          </div>
          {profileError && <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{profileError}</p>}
          {profileMessage && <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{profileMessage}</p>}
          <button className="btn-primary" disabled={savingProfile}><Save size={16} />{savingProfile ? 'Saving...' : 'Save name'}</button>
        </form>
      </section>

      <section className="card p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-violet-50 p-3 text-violet-600"><KeyRound size={20} /></div>
          <div><h2 className="font-bold">Change password</h2><p className="mt-1 text-sm text-slate-500">Confirm your current password before choosing a new one.</p></div>
        </div>
        <form onSubmit={changePassword} className="mt-6 space-y-4">
          <div><label className="label" htmlFor="current-password">Current password</label><input id="current-password" type="password" autoComplete="current-password" className="input" required value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label" htmlFor="new-password">New password</label><input id="new-password" type="password" autoComplete="new-password" minLength={8} maxLength={128} className="input" required value={newPassword} onChange={(event) => setNewPassword(event.target.value)} /></div>
            <div><label className="label" htmlFor="confirm-password">Confirm new password</label><input id="confirm-password" type="password" autoComplete="new-password" minLength={8} maxLength={128} className="input" required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} /></div>
          </div>
          {passwordError && <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{passwordError}</p>}
          {passwordMessage && <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{passwordMessage}</p>}
          <button className="btn-primary" disabled={savingPassword}><KeyRound size={16} />{savingPassword ? 'Updating...' : 'Update password'}</button>
        </form>
      </section>
    </div>
  )
}
