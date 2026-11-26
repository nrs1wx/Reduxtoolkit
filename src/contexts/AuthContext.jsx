import { createContext, useContext, useMemo, useState } from 'react'

const AuthContext = createContext(null)
function readUser() {
  try { return JSON.parse(localStorage.getItem('daymark.user.v1')) } catch { return null }
}
export function AuthProvider({ children }) {
  const [user, setUser] = useState(readUser)
  const value = useMemo(() => ({
    user,
    signIn: ({ name, email }) => {
      const next = { name: name.trim() || email.split('@')[0], email: email.trim() }
      localStorage.setItem('daymark.user.v1', JSON.stringify(next)); setUser(next)
    },
    signOut: () => { localStorage.removeItem('daymark.user.v1'); setUser(null) },
  }), [user])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
export const useAuth = () => useContext(AuthContext)
