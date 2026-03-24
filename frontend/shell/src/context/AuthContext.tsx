import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { apiJson } from '../lib/api'
import {
  decodeJwtPayload,
  getStoredToken,
  setStoredToken,
  type JwtPayload,
} from '../lib/auth'
import type { LoginResponse, RegisterBody, UserEntity } from '../types/api'

type AuthState = {
  token: string | null
  payload: JwtPayload | null
  isReady: boolean
}

type AuthContextValue = AuthState & {
  userId: string | null
  email: string | null
  role: string | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  register: (body: RegisterBody) => Promise<UserEntity>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    token: null,
    payload: null,
    isReady: false,
  })

  useEffect(() => {
    const token = getStoredToken()
    const payload = token ? decodeJwtPayload(token) : null
    setState({ token, payload, isReady: true })
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const { accessToken } = await apiJson<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
    setStoredToken(accessToken)
    const payload = decodeJwtPayload(accessToken)
    setState((s) => ({ ...s, token: accessToken, payload }))
  }, [])

  const register = useCallback(async (body: RegisterBody) => {
    const user = await apiJson<UserEntity>('/users/register', {
      method: 'POST',
      body: JSON.stringify(body),
    })
    return user
  }, [])

  const logout = useCallback(() => {
    setStoredToken(null)
    setState((s) => ({ ...s, token: null, payload: null }))
  }, [])

  const value = useMemo<AuthContextValue>(() => {
    const userId = state.payload?.sub ?? null
    const email = state.payload?.email ?? null
    const role = state.payload?.role ?? null
    return {
      ...state,
      userId,
      email,
      role,
      isAuthenticated: Boolean(state.token && userId),
      login,
      register,
      logout,
    }
  }, [state, login, register, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return ctx
}
