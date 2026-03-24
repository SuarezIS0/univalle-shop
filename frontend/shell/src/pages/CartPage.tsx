import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiJson } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import type { Product } from '../types/api'
import '../styles/auth.css'
import '../styles/cart.css'

export function CartPage() {
  const navigate = useNavigate()
  const { isAuthenticated, userId } = useAuth()
  const {
    cart,
    loading,
    checkout,
    refreshCart,
    removeFromCart,
    updateQuantity,
  } = useCart()
  const [products, setProducts] = useState<Product[]>([])
  const [checkoutLoading, setCheckoutLoading] = useState(false)
  const [checkoutErr, setCheckoutErr] = useState<string | null>(null)
  const [removingId, setRemovingId] = useState<string | null>(null)
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  useEffect(() => {
    if (!isAuthenticated) return
    let cancelled = false
    ;(async () => {
      try {
        const data = await apiJson<Product[]>('/products')
        if (!cancelled) setProducts(data)
      } catch {
        if (!cancelled) setProducts([])
      }
    })()
    return () => {
      cancelled = true
    }
  }, [isAuthenticated])

  const nameByProductId = useMemo(() => {
    const m = new Map<string, string>()
    products.forEach((p) => m.set(p.id, p.name))
    return m
  }, [products])

  const subtotal = useMemo(() => {
    if (!cart?.items?.length) return 0
    return cart.items.reduce((s, i) => s + i.price * i.quantity, 0)
  }, [cart])

  async function handleCheckout() {
    setCheckoutErr(null)
    setCheckoutLoading(true)
    try {
      await checkout()
      await refreshCart()
      navigate('/cuenta/pedidos', {
        replace: false,
        state: { fromCheckout: true },
      })
    } catch (e) {
      setCheckoutErr(
        e instanceof Error ? e.message : 'No se pudo completar el pedido',
      )
    } finally {
      setCheckoutLoading(false)
    }
  }

  async function handleRemove(productId: string) {
    setRemovingId(productId)
    try {
      await removeFromCart(productId)
    } catch {
      /* silently ignore */
    } finally {
      setRemovingId(null)
    }
  }

  async function handleQuantityChange(productId: string, newQty: number) {
    if (newQty < 1) return
    setUpdatingId(productId)
    try {
      await updateQuantity(productId, newQty)
    } catch {
      /* silently ignore */
    } finally {
      setUpdatingId(null)
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="page-cart">
        <div className="cart-login-hint">
          <p>
            Inicia sesión para ver tu carrito y completar compras con tu cuenta
            Univalle.
          </p>
          <Link to="/iniciar-sesion" className="btn-primary">
            Iniciar sesión
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="page-cart">
      <div className="page-cart__header">
        <h1>Tu carrito</h1>
        <p>
          Revisa cantidades y precios antes de confirmar. El pedido se registra
          en el servicio de órdenes.
        </p>
      </div>

      {checkoutErr && (
        <div className="auth-alert auth-alert--error catalog-toast">
          {checkoutErr}
        </div>
      )}

      {loading && <p className="catalog-state">Cargando carrito…</p>}

      {!loading && (!cart || !cart.items?.length) && (
        <div className="cart-empty">
          <h2>Tu carrito está vacío</h2>
          <p>Explora la tienda y agrega productos cuando quieras.</p>
          <Link to="/tienda" className="btn-primary">
            Ir a la tienda
          </Link>
        </div>
      )}

      {!loading && cart && cart.items.length > 0 && (
        <div className="cart-layout">
          <div className="cart-items">
            {cart.items.map((item) => {
              const name =
                nameByProductId.get(item.productId) ??
                `Producto ${item.productId.slice(0, 8)}…`
              const line = item.price * item.quantity
              const isRemoving = removingId === item.productId
              const isUpdating = updatingId === item.productId

              return (
                <div key={item.productId} className="cart-row">
                  <div className="cart-row__thumb" aria-hidden>
                    IMG
                  </div>
                  <div className="cart-row__info">
                    <h3>{name}</h3>
                    <p>
                      ${item.price.toLocaleString('es-CO')} c/u
                    </p>
                  </div>
                  <div className="cart-row__controls">
                    <button
                      type="button"
                      className="cart-qty-btn"
                      disabled={item.quantity <= 1 || isUpdating}
                      onClick={() =>
                        void handleQuantityChange(
                          item.productId,
                          item.quantity - 1,
                        )
                      }
                      aria-label="Reducir cantidad"
                    >
                      −
                    </button>
                    <span className="cart-qty-value">
                      {isUpdating ? '…' : item.quantity}
                    </span>
                    <button
                      type="button"
                      className="cart-qty-btn"
                      disabled={isUpdating}
                      onClick={() =>
                        void handleQuantityChange(
                          item.productId,
                          item.quantity + 1,
                        )
                      }
                      aria-label="Aumentar cantidad"
                    >
                      +
                    </button>
                  </div>
                  <div className="cart-row__sub">
                    ${line.toLocaleString('es-CO')}
                  </div>
                  <button
                    type="button"
                    className="cart-row__remove"
                    disabled={isRemoving}
                    onClick={() => void handleRemove(item.productId)}
                    aria-label={`Eliminar ${name}`}
                    title="Eliminar del carrito"
                  >
                    {isRemoving ? '…' : '✕'}
                  </button>
                </div>
              )
            })}
          </div>

          <aside className="cart-summary">
            <h2>Resumen</h2>
            <div className="cart-summary__row">
              <span>Productos ({cart.items.length})</span>
              <span>${subtotal.toLocaleString('es-CO')}</span>
            </div>
            <div className="cart-summary__row">
              <span>Usuario</span>
              <span title={userId ?? ''}>
                {userId ? `${userId.slice(0, 8)}…` : '—'}
              </span>
            </div>
            <div className="cart-summary__row cart-summary__row--total">
              <span>Total</span>
              <span>${subtotal.toLocaleString('es-CO')}</span>
            </div>
            <div className="cart-summary__actions">
              <button
                type="button"
                className="btn-primary auth-form__submit"
                disabled={checkoutLoading}
                onClick={() => void handleCheckout()}
              >
                {checkoutLoading ? 'Procesando…' : 'Confirmar pedido'}
              </button>
              <Link to="/tienda" className="btn-ghost btn-block">
                Seguir comprando
              </Link>
              <Link to="/cuenta/pedidos" className="btn-ghost btn-block">
                Ver mis pedidos
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}
