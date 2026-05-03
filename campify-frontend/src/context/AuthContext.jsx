import { createContext, useContext, useState, useEffect } from 'react'
import { login as loginApi, logout as logoutApi } from '../api/auth'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]   = useState(null)
  const [role, setRole]   = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // restore session from localStorage on app load
    const storedUser  = localStorage.getItem('user')
    const storedRole  = localStorage.getItem('role')
    const storedToken = localStorage.getItem('access_token')

    if (storedUser && storedRole && storedToken) {
      setUser(JSON.parse(storedUser))
      setRole(storedRole)
    }
    setLoading(false)
  }, [])

  const login = async (email, password) => {
    const res = await loginApi({ email, password })
    const { access, refresh, role, user } = res.data

    localStorage.setItem('access_token', access)
    localStorage.setItem('refresh_token', refresh)
    localStorage.setItem('role', role)
    localStorage.setItem('user', JSON.stringify(user))

    setUser(user)
    setRole(role)
    return role
  }

  const logout = async () => {
    try {
      const refresh = localStorage.getItem('refresh_token')
      await logoutApi({ refresh })
    } catch {
      // continue logout even if API fails
    }
    localStorage.clear()
    setUser(null)
    setRole(null)
  }

  return (
    <AuthContext.Provider value={{
      user, role, loading,
      isAuthenticated: !!user,
      login, logout
    }}>
      {!loading && children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}