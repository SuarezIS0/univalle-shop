import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import '../styles/dashboard.css'

export function DashboardPage() {
  const { userId } = useAuth()
  const { itemCount } = useCart()

  return (
    <>
      <div className="dashboard-cards">
        <div className="dash-stat">
          <div className="dash-stat__label">Ítems en carrito</div>
          <div className="dash-stat__value">{itemCount}</div>
        </div>
        <div className="dash-stat">
          <div className="dash-stat__label">ID de usuario</div>
          <div
            className="dash-stat__value dash-stat__value--mono"
            title={userId ?? ''}
          >
            {userId ? `${userId.slice(0, 12)}…` : '—'}
          </div>
        </div>
        <div className="dash-stat">
          <div className="dash-stat__label">Estado</div>
          <div className="dash-stat__value dash-stat__value--status">
            Activo
          </div>
        </div>
      </div>

      <section className="dash-panel">
        <h2 className="dash-panel__title">Accesos rápidos</h2>
        <div className="dash-quick">
          <Link to="/tienda">Ver catálogo</Link>
          <Link to="/carrito">Ir al carrito</Link>
          <Link to="/cuenta/pedidos">Mis pedidos</Link>
          <Link to="/">Volver al inicio</Link>
        </div>
      </section>

      <section className="dash-panel">
        <h2 className="dash-panel__title">Flujo de compra</h2>
        <p className="dash-panel__empty">
          Explora la <Link to="/tienda">tienda</Link>, agrega productos al{' '}
          <Link to="/carrito">carrito</Link> y confirma el pedido. Luego revisa
          el historial en <Link to="/cuenta/pedidos">Mis pedidos</Link>.
        </p>
      </section>
    </>
  )
}
