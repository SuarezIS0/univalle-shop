import { useEffect, useState } from 'react'
import './App.css'

type Product = {
  id: string
  name: string
  description: string
  price: number
  stock: number
}

const API_BASE = 'http://localhost:3000/api'

function App() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoading(true)
        const res = await fetch(`${API_BASE}/products`)
        if (!res.ok) {
          throw new Error('Error cargando productos')
        }
        const data = await res.json()
        setProducts(data)
      } catch (err: any) {
        setError(err.message ?? 'Error inesperado')
      } finally {
        setLoading(false)
      }
    }

    loadProducts()
  }, [])

  return (
    <div className="app">
      <header className="header">
        <h1>Univalle Shop</h1>
        <span className="badge">Catálogo</span>
      </header>

      <main className="content">
        {loading && <p>Cargando productos...</p>}
        {error && <p className="error">{error}</p>}

        {!loading && !error && (
          <div className="grid">
            {products.map((p) => (
              <article key={p.id} className="card">
                <h2>{p.name}</h2>
                <p className="description">{p.description}</p>
                <p className="price">
                  ${p.price.toLocaleString('es-CO', { minimumFractionDigits: 0 })}
                </p>
                <p className="stock">
                  Stock: <strong>{p.stock}</strong>
                </p>
              </article>
            ))}
            {products.length === 0 && (
              <p>No hay productos registrados todavía.</p>
            )}
          </div>
        )}
      </main>
    </div>
  )
}

export default App
