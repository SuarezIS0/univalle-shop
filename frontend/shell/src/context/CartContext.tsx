import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { apiJson } from '../lib/api'
import { useAuth } from './AuthContext'
import type { Cart } from '../types/api'

type CartContextValue = {
  cart: Cart | null
  loading: boolean
  itemCount: number
  refreshCart: () => Promise<void>
  addToCart: (productId: string, quantity: number, price: number) => Promise<void>
  removeFromCart: (productId: string) => Promise<void>
  updateQuantity: (productId: string, quantity: number) => Promise<void>
  checkout: () => Promise<unknown>
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const { userId, isAuthenticated } = useAuth()
  const [cart, setCart] = useState<Cart | null>(null)
  const [loading, setLoading] = useState(false)

  const refreshCart = useCallback(async () => {
    if (!userId) {
      setCart(null)
      return
    }
    setLoading(true)
    try {
      const data = await apiJson<Cart | null>(`/cart/${userId}`)
      setCart(data)
    } catch {
      setCart(null)
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    void refreshCart()
  }, [refreshCart])

  const addToCart = useCallback(
    async (productId: string, quantity: number, price: number) => {
      if (!userId) throw new Error('Debes iniciar sesión')
      await apiJson('/cart/items', {
        method: 'POST',
        body: JSON.stringify({ userId, productId, quantity, price }),
      })
      await refreshCart()
    },
    [userId, refreshCart],
  )

  const removeFromCart = useCallback(
    async (productId: string) => {
      if (!userId) throw new Error('Debes iniciar sesión')
      await apiJson(
        `/cart/${encodeURIComponent(userId)}/items/${encodeURIComponent(productId)}`,
        { method: 'DELETE' },
      )
      await refreshCart()
    },
    [userId, refreshCart],
  )

  const updateQuantity = useCallback(
    async (productId: string, quantity: number) => {
      if (!userId) throw new Error('Debes iniciar sesión')
      await apiJson(
        `/cart/${encodeURIComponent(userId)}/items/${encodeURIComponent(productId)}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ quantity }),
        },
      )
      await refreshCart()
    },
    [userId, refreshCart],
  )

  const checkout = useCallback(async () => {
    if (!userId) throw new Error('Debes iniciar sesión')
    const order = await apiJson<unknown>(`/orders/${userId}/checkout`, {
      method: 'POST',
      body: JSON.stringify({}),
    })
    await refreshCart()
    return order
  }, [userId, refreshCart])

  const itemCount = useMemo(() => {
    if (!cart?.items?.length) return 0
    return cart.items.reduce((n, i) => n + i.quantity, 0)
  }, [cart])

  const value = useMemo(
    () => ({
      cart: isAuthenticated ? cart : null,
      loading: isAuthenticated ? loading : false,
      itemCount: isAuthenticated ? itemCount : 0,
      refreshCart,
      addToCart,
      removeFromCart,
      updateQuantity,
      checkout,
    }),
    [
      cart,
      loading,
      itemCount,
      isAuthenticated,
      refreshCart,
      addToCart,
      removeFromCart,
      updateQuantity,
      checkout,
    ],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart debe usarse dentro de CartProvider')
  return ctx
}
