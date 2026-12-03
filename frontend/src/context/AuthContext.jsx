/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext } from 'react'

const AuthContext = createContext({ user: null, role: null, isAuthenticated: false })

export function AuthProvider({ children }) {
  return <AuthContext.Provider value={{ user: null, role: null, isAuthenticated: false }}>{children}</AuthContext.Provider>
}

export function useAuth() { return useContext(AuthContext) }
