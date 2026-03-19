import { createContext, useContext, useState } from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)

// ─── Offline / local-storage user store ──────────────────────────
// Used when backend is not reachable. Data is stored in localStorage.
const LOCAL_USERS_KEY = 'nextstep_users'
const LOCAL_TOKEN_KEY = 'token'
const LOCAL_USER_KEY  = 'user'

function getLocalUsers() {
  try { return JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || '[]') } catch { return [] }
}
function saveLocalUsers(users) {
  localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users))
}
function makeLocalToken(id) {
  // Simple base64 "token" — not secure, only for offline demo mode
  return btoa(JSON.stringify({ id, exp: Date.now() + 30 * 24 * 60 * 60 * 1000 }))
}
function persistSession(user, token) {
  localStorage.setItem(LOCAL_TOKEN_KEY, token)
  localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(user))
}

// ─── Provider ────────────────────────────────────────────────────
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem(LOCAL_USER_KEY)
      return stored ? JSON.parse(stored) : null
    } catch { return null }
  })
  const [loading, setLoading] = useState(false)
  const [offlineMode, setOfflineMode] = useState(false)

  // ── Signup ──────────────────────────────────────────────────────
  const signup = async (name, email, password) => {
    // Try real backend first
    try {
      const { data } = await api.post('/auth/register', { name, email, password })
      persistSession(data.user, data.token)
      setUser(data.user)
      setOfflineMode(false)
      return data
    } catch (err) {
      // If network/server error or timeout, fall back to demo mode
      if (!api.isServerDown(err)) throw err

      // Local mode signup
      const users = getLocalUsers()
      if (users.find(u => u.email === email)) {
        throw new Error('Email already registered (offline mode)')
      }
      const newUser = {
        _id: Date.now().toString(),
        name,
        email,
        password, // stored plainly only in demo offline mode
        goals: [],
        createdAt: new Date().toISOString(),
      }
      users.push(newUser)
      saveLocalUsers(users)
      const token = makeLocalToken(newUser._id)
      const { password: _, ...safeUser } = newUser
      persistSession(safeUser, token)
      setUser(safeUser)
      setOfflineMode(true)
      return { user: safeUser, token, offline: true }
    }
  }

  // ── Login ───────────────────────────────────────────────────────
  const login = async (email, password) => {
    // Try real backend first
    try {
      const { data } = await api.post('/auth/login', { email, password })
      persistSession(data.user, data.token)
      setUser(data.user)
      setOfflineMode(false)
      return data
    } catch (err) {
      // If network/server error or timeout, fall back to demo mode
      if (!api.isServerDown(err)) throw err

      // Local mode login
      const users = getLocalUsers()
      const found = users.find(u => u.email === email && u.password === password)
      if (!found) {
        const e = new Error('Invalid email or password')
        e.response = { data: { message: 'Invalid email or password' } }
        throw e
      }
      const token = makeLocalToken(found._id)
      const { password: _, ...safeUser } = found
      persistSession(safeUser, token)
      setUser(safeUser)
      setOfflineMode(true)
      return { user: safeUser, token, offline: true }
    }
  }

  // ── Logout ──────────────────────────────────────────────────────
  const logout = () => {
    localStorage.removeItem(LOCAL_TOKEN_KEY)
    localStorage.removeItem(LOCAL_USER_KEY)
    setUser(null)
    setOfflineMode(false)
  }

  // ── Update User ─────────────────────────────────────────────────
  const updateUser = (updated) => {
    const merged = { ...user, ...updated }
    localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(merged))
    setUser(merged)
    // Also update in local user store if in offline mode
    if (offlineMode) {
      const users = getLocalUsers()
      const idx = users.findIndex(u => u._id === merged._id)
      if (idx !== -1) { users[idx] = { ...users[idx], ...updated }; saveLocalUsers(users) }
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, offlineMode, login, signup, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
