/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { fetchMe, login, register, setAuthToken } from '../api'

const AuthContext = createContext(null)
const AUTH_STORAGE_KEY = 'book-store-auth'

function readStoredAuth() {
  const rawValue = localStorage.getItem(AUTH_STORAGE_KEY)

  if (!rawValue) {
    return { token: '', user: null }
  }

  try {
    const parsed = JSON.parse(rawValue)
    return {
      token: parsed.token || '',
      user: parsed.user || null,
    }
  } catch {
    return { token: '', user: null }
  }
}

export function AuthProvider({ children }) {
  const initialAuth = useMemo(() => readStoredAuth(), [])
  const [token, setToken] = useState(initialAuth.token)
  const [user, setUser] = useState(initialAuth.user)
  const [booting, setBooting] = useState(Boolean(initialAuth.token))

  function clearAuthState() {
    setAuthToken('')
    setToken('')
    setUser(null)
    setBooting(false)
    localStorage.removeItem(AUTH_STORAGE_KEY)
  }

  useEffect(() => {
    if (!token) {
      return
    }

    setAuthToken(token)

    fetchMe()
      .then((response) => {
        const nextUser = response.data.user
        setUser(nextUser)
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ token, user: nextUser }))
      })
      .catch(() => {
        clearAuthState()
      })
      .finally(() => {
        setBooting(false)
      })
  }, [token])

  async function handleLogin(credentials) {
    const response = await login(credentials)
    const nextToken = response.data.token
    const nextUser = response.data.user

    setAuthToken(nextToken)
    setToken(nextToken)
    setUser(nextUser)
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ token: nextToken, user: nextUser }))
  }

  async function handleRegister(payload) {
    const response = await register(payload)
    const nextToken = response.data.token
    const nextUser = response.data.user

    setAuthToken(nextToken)
    setToken(nextToken)
    setUser(nextUser)
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ token: nextToken, user: nextUser }))
  }

  async function completeOAuthLogin(nextToken) {
    if (!nextToken) {
      throw new Error('Missing auth token')
    }

    setBooting(true)
    setAuthToken(nextToken)

    try {
      const response = await fetchMe()
      const nextUser = response.data.user

      setToken(nextToken)
      setUser(nextUser)
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ token: nextToken, user: nextUser }))
    } catch {
      clearAuthState()
      throw new Error('Unable to complete social login. Please try again.')
    } finally {
      setBooting(false)
    }
  }

  function logout() {
    clearAuthState()
  }

  const value = {
    token,
    user,
    role: user?.role || null,
    isAuthenticated: Boolean(token && user),
    booting,
    login: handleLogin,
    register: handleRegister,
    completeOAuthLogin,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}
