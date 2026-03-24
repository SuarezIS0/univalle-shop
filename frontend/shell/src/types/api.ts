export type Product = {
  id: string
  name: string
  description: string
  price: number
  stock: number
  categoryId?: string
  imageUrl?: string
}

export type CartItem = {
  productId: string
  quantity: number
  price: number
}

export type Cart = {
  userId: string
  items: CartItem[]
}

export type OrderItem = {
  productId: string
  quantity: number
  price: number
}

export type Order = {
  id: string
  userId: string
  items: OrderItem[]
  total: number
  status: 'PENDING' | 'PAID' | 'CANCELLED'
  /** ISO desde el API */
  createdAt: string
  /** Intent de pago en payments-service (si el checkout lo creó) */
  paymentId?: string | null
}

export type LoginResponse = {
  accessToken: string
}

export type RegisterBody = {
  email: string
  name: string
  password: string
  role: 'STUDENT' | 'TEACHER' | 'ADMIN'
}

export type UserEntity = {
  id: string
  email: string
  name: string
  role: string
  passwordHash: string
}
