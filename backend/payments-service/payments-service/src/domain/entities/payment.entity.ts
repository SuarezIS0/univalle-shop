export type PaymentStatus = 'PENDING' | 'COMPLETED' | 'FAILED';

export class Payment {
  constructor(
    public readonly id: string,
    public readonly orderId: string,
    public readonly userId: string,
    public readonly amount: number,
    public readonly status: PaymentStatus,
    public readonly createdAt: Date,
  ) {}
}
