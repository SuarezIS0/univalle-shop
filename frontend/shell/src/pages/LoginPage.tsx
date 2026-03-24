import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import '../styles/auth.css'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: { pathname: string } })?.from
    ?.pathname

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await login(email, password)
      navigate(from ?? '/cuenta', { replace: true })
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo iniciar sesión')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page-auth">
      <aside className="auth-aside">
        <h2>Bienvenido de vuelta</h2>
        <p>
          Accede con tu cuenta Univalle Shop para ver tu carrito, tus pedidos y
          el catálogo personalizado.
        </p>
        <ul className="auth-aside__list">
          <li>Carrito sincronizado con tu usuario</li>
          <li>Historial de pedidos (próximamente ampliado)</li>
          <li>Sesión segura con token</li>
        </ul>
      </aside>

      <div className="auth-panel">
        <div className="auth-card">
          <div className="auth-card__header">
            <h1>Iniciar sesión</h1>
            <p>
              ¿No tienes cuenta? <Link to="/registro">Regístrate aquí</Link>
            </p>
          </div>

          {error && (
            <div className="auth-alert auth-alert--error" role="alert">
              {error}
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="login-email">Correo electrónico</label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu.correo@correounivalle.edu.co"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="login-password">Contraseña</label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button
              type="submit"
              className="btn-primary auth-form__submit"
              disabled={loading}
            >
              {loading ? 'Entrando…' : 'Entrar'}
            </button>
          </form>

          <div className="auth-divider">o</div>
          <p className="auth-footer-link">
            <Link to="/tienda" className="btn-ghost btn-block">
              Continuar solo viendo la tienda
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
