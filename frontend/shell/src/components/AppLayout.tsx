import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import '../styles/layout.css'

export function AppLayout() {
  const { isAuthenticated, email, logout } = useAuth()
  const { itemCount } = useCart()
  const navigate = useNavigate()

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="site-header__inner">
          <Link to="/" className="site-logo">
            <span className="site-logo__mark">UV</span>
            Univalle Shop
          </Link>

          <nav className="site-nav">
            <NavLink
              to="/"
              end
              className={({ isActive }) => (isActive ? 'is-active' : '')}
            >
              Inicio
            </NavLink>
            <NavLink
              to="/tienda"
              className={({ isActive }) => (isActive ? 'is-active' : '')}
            >
              Tienda
            </NavLink>
            {isAuthenticated && (
              <NavLink
                to="/cuenta"
                className={({ isActive }) => (isActive ? 'is-active' : '')}
              >
                Mi cuenta
              </NavLink>
            )}
          </nav>

          <div className="site-actions">
            <button
              type="button"
              className="btn-icon-cart"
              aria-label="Ver carrito"
              onClick={() => navigate('/carrito')}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden
              >
                <path d="M6 6h15l-1.5 9h-12z" />
                <circle cx="9" cy="20" r="1" />
                <circle cx="18" cy="20" r="1" />
              </svg>
              {itemCount > 0 && (
                <span className="btn-icon-cart__badge">{itemCount}</span>
              )}
            </button>

            {isAuthenticated ? (
              <div className="user-menu">
                <span className="user-menu__email" title={email ?? ''}>
                  {email}
                </span>
                <button type="button" className="btn-ghost" onClick={logout}>
                  Salir
                </button>
              </div>
            ) : (
              <>
                <Link to="/iniciar-sesion" className="btn-ghost">
                  Entrar
                </Link>
                <Link to="/registro" className="btn-primary">
                  Registrarse
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="site-main">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="site-footer__inner">
          <div className="site-footer__brand">
            <strong>Univalle Shop</strong>
            <p>
              Tienda oficial para la comunidad Univalle. Productos, pedidos y
              experiencia pensada para estudiantes, docentes y personal
              administrativo.
            </p>
          </div>
          <div className="site-footer__col">
            <h4>Tienda</h4>
            <ul>
              <li><Link to="/tienda">Catálogo</Link></li>
              <li><Link to="/carrito">Carrito</Link></li>
            </ul>
          </div>
          <div className="site-footer__col">
            <h4>Cuenta</h4>
            <ul>
              <li><Link to="/registro">Crear cuenta</Link></li>
              <li><Link to="/iniciar-sesion">Iniciar sesión</Link></li>
            </ul>
          </div>
          <div className="site-footer__col">
            <h4>Institución</h4>
            <ul>
              <li><span>Universidad del Valle</span></li>
              <li><span>Desarrollo de Software 3</span></li>
            </ul>
          </div>
        </div>
        <div className="site-footer__bottom">
          © {new Date().getFullYear()} Univalle Shop — Proyecto académico
        </div>
      </footer>
    </div>
  )
}
