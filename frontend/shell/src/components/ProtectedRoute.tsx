import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import '../styles/layout.css'

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isReady, isAuthenticated } = useAuth()
  const location = useLocation()

  if (!isReady) {
    return <div className="page-loading">Cargando…</div>
  }

  if (!isAuthenticated) {
    return (
      <Navigate to="/iniciar-sesion" replace state={{ from: location }} />
    )
  }

  return <>{children}</>
}
