export class OrderItem {
  constructor(
    public readonly productId: string,
    public readonly quantity: number,
    public readonly price: number,
  ) {}
}

export class Order {
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public readonly items: OrderItem[],
    public readonly total: number,
    public readonly status: 'PENDING' | 'PAID' | 'CANCELLED',
    public readonly createdAt: Date,
    /** Id del registro en payments-service (si se creó el intento de pago) */
    public readonly paymentId?: string | null,
  ) {}
}

