import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiJson } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import type { Product } from '../types/api'
import '../styles/auth.css'
import '../styles/catalog.css'

export function CatalogPage() {
  const { isAuthenticated } = useAuth()
  const { addToCart } = useCart()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [qtyById, setQtyById] = useState<Record<string, number>>({})
  const [addingId, setAddingId] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        setLoading(true)
        const data = await apiJson<Product[]>('/products')
        if (!cancelled) {
          setProducts(data)
          const initial: Record<string, number> = {}
          data.forEach((p) => {
            initial[p.id] = 1
          })
          setQtyById(initial)
        }
      } catch (e) {
        if (!cancelled)
          setError(e instanceof Error ? e.message : 'Error al cargar')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  async function handleAdd(product: Product) {
    if (!isAuthenticated) {
      setToast('Inicia sesión para agregar al carrito')
      setTimeout(() => setToast(null), 3000)
      return
    }
    const q = qtyById[product.id] ?? 1
    if (q < 1 || q > product.stock) return
    setAddingId(product.id)
    try {
      await addToCart(product.id, q, product.price)
      setToast(`${product.name} · ${q} u. al carrito`)
      setTimeout(() => setToast(null), 2500)
    } catch (e) {
      setToast(e instanceof Error ? e.message : 'Error al agregar')
      setTimeout(() => setToast(null), 3000)
    } finally {
      setAddingId(null)
    }
  }

  return (
    <div className="page-catalog">
      <div className="catalog-hero">
        <h1>Tienda institucional</h1>
        <p>
          Productos oficiales y utilidades para la comunidad Univalle. Precios
          en pesos colombianos; stock actualizado desde el catálogo.
        </p>
      </div>

      <div className="catalog-toolbar">
        <span className="catalog-toolbar__meta">
          {loading
            ? 'Cargando catálogo…'
            : `${products.length} producto${products.length === 1 ? '' : 's'} disponible${products.length === 1 ? '' : 's'}`}
        </span>
        {!isAuthenticated && (
          <span className="catalog-toolbar__meta">
            <Link to="/iniciar-sesion">Inicia sesión</Link> para comprar
          </span>
        )}
      </div>

      {toast && (
        <div
          className="auth-alert auth-alert--success"
          style={{ marginBottom: 'var(--space-6)' }}
          role="status"
        >
          {toast}
        </div>
      )}

      {loading && <div className="catalog-state">Cargando productos…</div>}
      {error && (
        <div className="catalog-state catalog-state--error">{error}</div>
      )}

      {!loading && !error && (
        <div className="catalog-grid">
          {products.map((p) => {
            const q = qtyById[p.id] ?? 1
            return (
              <article key={p.id} className="product-card">
                <div className="product-card__media">
                  {p.imageUrl ? (
                    <img src={p.imageUrl} alt="" />
                  ) : (
                    <span>Sin imagen</span>
                  )}
                </div>
                <div className="product-card__body">
                  {p.categoryId && (
                    <span className="product-card__category">
                      {p.categoryId}
                    </span>
                  )}
                  <h2 className="product-card__title">{p.name}</h2>
                  <p className="product-card__desc">{p.description}</p>
                  <div className="product-card__footer">
                    <div>
                      <div className="product-card__price">
                        ${p.price.toLocaleString('es-CO')}
                      </div>
                      <div className="product-card__stock">
                        Stock: {p.stock} u.
                      </div>
                    </div>
                  </div>
                  <div className="product-card__actions">
                    <input
                      className="product-card__qty"
                      type="number"
                      min={1}
                      max={p.stock}
                      value={q}
                      onChange={(e) =>
                        setQtyById((prev) => ({
                          ...prev,
                          [p.id]: Math.max(
                            1,
                            Math.min(
                              p.stock,
                              Number(e.target.value) || 1,
                            ),
                          ),
                        }))
                      }
                      aria-label={`Cantidad para ${p.name}`}
                    />
                    <button
                      type="button"
                      className="btn-add-cart"
                      disabled={
                        !p.stock || addingId === p.id || !isAuthenticated
                      }
                      onClick={() => handleAdd(p)}
                    >
                      {addingId === p.id ? 'Agregando…' : 'Agregar'}
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div className="catalog-state">No hay productos por ahora.</div>
      )}
    </div>
  )
}
