import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { apiJson } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import type { Order, Product } from '../types/api'
import '../styles/dashboard.css'
import '../styles/orders.css'

function statusLabel(status: Order['status']): string {
  const map: Record<Order['status'], string> = {
    PENDING: 'Pendiente',
    PAID: 'Pagado',
    CANCELLED: 'Cancelado',
  }
  return map[status] ?? status
}

function formatDate(iso: string): string {
  try {
    const d = new Date(iso)
    return d.toLocaleString('es-CO', {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
  } catch {
    return iso
  }
}

export function OrdersPage() {
  const { userId, isAuthenticated } = useAuth()
  const location = useLocation()
  const fromCheckout = Boolean(
    (location.state as { fromCheckout?: boolean } | null)?.fromCheckout,
  )

  const [orders, setOrders] = useState<Order[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [confirmingId, setConfirmingId] = useState<string | null>(null)
  const [payMessage, setPayMessage] = useState<string | null>(null)

  const loadOrders = useCallback(async () => {
    if (!userId) return
    setLoading(true)
    setError(null)
    try {
      const [ordersData, productsData] = await Promise.all([
        apiJson<Order[]>(`/orders/user/${encodeURIComponent(userId)}`),
        apiJson<Product[]>('/products').catch(() => [] as Product[]),
      ])
      const sorted = [...ordersData].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      setOrders(sorted)
      setProducts(productsData)
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'No se pudieron cargar los pedidos',
      )
      setOrders([])
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    if (!isAuthenticated || !userId) {
      setLoading(false)
      return
    }
    void loadOrders()
  }, [isAuthenticated, userId, loadOrders])

  async function handleSimulatePay(paymentId: string) {
    setPayMessage(null)
    setConfirmingId(paymentId)
    try {
      await apiJson(`/payments/${encodeURIComponent(paymentId)}/confirm`, {
        method: 'POST',
        body: JSON.stringify({}),
      })
      setPayMessage('Pago simulado correctamente. El pedido quedó como Pagado.')
      await loadOrders()
    } catch (e) {
      setPayMessage(
        e instanceof Error ? e.message : 'No se pudo confirmar el pago',
      )
    } finally {
      setConfirmingId(null)
    }
  }

  const nameByProductId = useMemo(() => {
    const m = new Map<string, string>()
    products.forEach((p) => m.set(p.id, p.name))
    return m
  }, [products])

  if (!isAuthenticated || !userId) {
    return (
      <section className="orders-section">
        <p className="orders-hint">
          <Link to="/iniciar-sesion">Inicia sesión</Link> para ver tus pedidos.
        </p>
      </section>
    )
  }

  return (
    <section className="orders-section">
      <div className="orders-page-header">
        <h2 className="orders-page-title">Mis pedidos</h2>
        <p className="orders-page-sub">
          Historial de compras confirmadas desde tu carrito.
        </p>
      </div>

      {fromCheckout && (
        <div className="auth-alert auth-alert--success catalog-toast orders-banner">
          ¡Pedido registrado! Si hay pago pendiente, usa &quot;Simular pago&quot;
          (demo) para marcarlo como pagado.
        </div>
      )}

      {payMessage && (
        <div
          className={`auth-alert catalog-toast orders-banner ${payMessage.includes('correctamente') ? 'auth-alert--success' : 'auth-alert--error'}`}
        >
          {payMessage}
        </div>
      )}

      {loading && <p className="catalog-state">Cargando pedidos…</p>}
      {error && !loading && (
        <div className="auth-alert auth-alert--error catalog-toast">{error}</div>
      )}

      {!loading && !error && orders.length === 0 && (
        <div className="orders-empty dash-panel">
          <h3 className="dash-panel__title">Aún no tienes pedidos</h3>
          <p className="dash-panel__empty">
            Cuando confirmes un pedido desde el carrito, aparecerá aquí con sus
            productos y totales.
          </p>
          <Link to="/tienda" className="btn-primary orders-empty__cta">
            Ir a la tienda
          </Link>
        </div>
      )}

      {!loading && orders.length > 0 && (
        <ul className="orders-list">
          {orders.map((order) => (
            <li key={order.id} className="order-card">
              <div className="order-card__head">
                <div>
                  <span className="order-card__id" title={order.id}>
                    Pedido #{order.id.slice(0, 8)}…
                  </span>
                  <time className="order-card__date" dateTime={order.createdAt}>
                    {formatDate(order.createdAt)}
                  </time>
                </div>
                <div className="order-card__meta">
                  <span
                    className={`order-status order-status--${order.status.toLowerCase()}`}
                  >
                    {statusLabel(order.status)}
                  </span>
                  <strong className="order-card__total">
                    ${order.total.toLocaleString('es-CO')}
                  </strong>
                </div>
              </div>
              <ul className="order-items">
                {order.items.map((item, idx) => {
                  const name =
                    nameByProductId.get(item.productId) ??
                    `Producto ${item.productId.slice(0, 8)}…`
                  const line = item.price * item.quantity
                  return (
                    <li key={`${item.productId}-${idx}`} className="order-item">
                      <span className="order-item__name">{name}</span>
                      <span className="order-item__qty">
                        {item.quantity} × ${item.price.toLocaleString('es-CO')}
                      </span>
                      <span className="order-item__line">
                        ${line.toLocaleString('es-CO')}
                      </span>
                    </li>
                  )
                })}
              </ul>
              {order.status === 'PENDING' && order.paymentId && (
                <div className="order-card__pay">
                  <button
                    type="button"
                    className="btn-primary order-card__pay-btn"
                    disabled={confirmingId === order.paymentId}
                    onClick={() => void handleSimulatePay(order.paymentId!)}
                  >
                    {confirmingId === order.paymentId
                      ? 'Procesando…'
                      : 'Simular pago (demo)'}
                  </button>
                  <span className="order-card__pay-hint">
                    Integración mínima con payments-service
                  </span>
                </div>
              )}
              {order.status === 'PENDING' && !order.paymentId && (
                <p className="order-card__pay-missing">
                  Sin registro de pago (servicio de pagos no disponible en el
                  checkout).
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
