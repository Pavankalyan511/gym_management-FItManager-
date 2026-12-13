import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

function decodeToken(token) {
  try {
    const payload = token.split('.')[1]
    return JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')))
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('fitmanager_token'))
  const [profile, setProfile] = useState(() => {
    const stored = localStorage.getItem('fitmanager_profile')
    return stored ? JSON.parse(stored) : null
  })

  const payload = token ? decodeToken(token) : null
  const role = profile?.role || payload?.role

  useEffect(() => {
    if (!token) return undefined
    let active = true
    api.get('/auth/me')
      .then(({ data }) => {
        if (!active) return
        localStorage.setItem('fitmanager_profile', JSON.stringify(data))
        setProfile(data)
      })
      .catch(() => {
        if (!active) return
        localStorage.removeItem('fitmanager_profile')
        setProfile(null)
      })
    return () => { active = false }
  }, [token])

  const login = (accessToken, userProfile = null) => {
    localStorage.setItem('fitmanager_token', accessToken)
    setToken(accessToken)
    if (userProfile) {
      localStorage.setItem('fitmanager_profile', JSON.stringify(userProfile))
      setProfile(userProfile)
    }
  }

  const logout = () => {
    localStorage.removeItem('fitmanager_token')
    localStorage.removeItem('fitmanager_profile')
    setToken(null)
    setProfile(null)
  }

  const updateProfile = (nextProfile) => {
    localStorage.setItem('fitmanager_profile', JSON.stringify(nextProfile))
    setProfile(nextProfile)
  }

  const value = useMemo(() => ({ token, role, profile, login, logout, updateProfile }), [token, role, profile])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
