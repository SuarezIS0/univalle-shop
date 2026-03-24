import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import '../styles/dashboard.css'

function roleLabel(role: string | null): string {
  if (!role) return 'Miembro'
  const map: Record<string, string> = {
    STUDENT: 'Estudiante',
    TEACHER: 'Docente',
    ADMIN: 'Administrativo',
  }
  return map[role] ?? role
}

export function AccountLayout() {
  const { email, role } = useAuth()
  const { itemCount } = useCart()
  const initial = email?.charAt(0).toUpperCase() ?? '?'

  return (
    <div className="page-dashboard">
      <div className="dashboard-header">
        <h1>Mi cuenta</h1>
        <p>
          Centro de control de tu experiencia en Univalle Shop: pedidos, carrito
          y accesos rápidos.
        </p>
      </div>

      <div className="dashboard-grid">
        <aside className="dashboard-sidebar">
          <div className="dashboard-profile">
            <div className="dashboard-avatar" aria-hidden>
              {initial}
            </div>
            <p className="dashboard-profile__name">{email}</p>
            <p className="dashboard-profile__role">{roleLabel(role)}</p>
          </div>
          <nav className="dashboard-nav">
            <NavLink
              to="/cuenta"
              end
              className={({ isActive }) => (isActive ? 'is-active' : '')}
            >
              Resumen
            </NavLink>
            <NavLink
              to="/cuenta/pedidos"
              className={({ isActive }) => (isActive ? 'is-active' : '')}
            >
              Mis pedidos
            </NavLink>
            <NavLink
              to="/tienda"
              className={({ isActive }) => (isActive ? 'is-active' : '')}
            >
              Tienda
            </NavLink>
            <NavLink
              to="/carrito"
              className={({ isActive }) => (isActive ? 'is-active' : '')}
            >
              Carrito
              {itemCount > 0 ? ` (${itemCount})` : ''}
            </NavLink>
          </nav>
        </aside>

        <div className="dashboard-main">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
