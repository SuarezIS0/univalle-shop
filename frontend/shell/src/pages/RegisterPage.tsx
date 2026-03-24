import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import type { RegisterBody } from '../types/api'
import '../styles/auth.css'

export function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<RegisterBody['role']>('STUDENT')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSuccess(false)
    setLoading(true)
    try {
      await register({ name, email, password, role })
      setSuccess(true)
      setTimeout(() => navigate('/iniciar-sesion'), 1500)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No se pudo registrar')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page-auth">
      <aside className="auth-aside">
        <h2>Únete a Univalle Shop</h2>
        <p>
          Una cuenta te permite guardar tu carrito, completar pedidos y
          acceder a funciones reservadas para la comunidad universitaria.
        </p>
        <ul className="auth-aside__list">
          <li>Perfil vinculado a tu correo</li>
          <li>Rol: estudiante, docente o administrativo</li>
          <li>Contraseña protegida en el servidor</li>
        </ul>
      </aside>

      <div className="auth-panel">
        <div className="auth-card">
          <div className="auth-card__header">
            <h1>Crear cuenta</h1>
            <p>
              ¿Ya tienes cuenta?{' '}
              <Link to="/iniciar-sesion">Inicia sesión</Link>
            </p>
          </div>

          {error && (
            <div className="auth-alert auth-alert--error" role="alert">
              {error}
            </div>
          )}
          {success && (
            <div className="auth-alert auth-alert--success" role="status">
              ¡Registro exitoso! Redirigiendo al inicio de sesión…
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="reg-name">Nombre completo</label>
              <input
                id="reg-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nombre y apellido"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="reg-email">Correo institucional</label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="usuario@correounivalle.edu.co"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="reg-role">Vínculo con la universidad</label>
              <select
                id="reg-role"
                value={role}
                onChange={(e) =>
                  setRole(e.target.value as RegisterBody['role'])
                }
              >
                <option value="STUDENT">Estudiante</option>
                <option value="TEACHER">Docente</option>
                <option value="ADMIN">Administrativo</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="reg-password">Contraseña</label>
              <input
                id="reg-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                required
              />
            </div>
            <button
              type="submit"
              className="btn-primary auth-form__submit"
              disabled={loading || success}
            >
              {loading ? 'Creando cuenta…' : 'Registrarme'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
