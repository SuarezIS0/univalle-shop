import { Order } from '../../../domain/entities/order.entity';

export type PaymentSummary = {
  id: string;
  status: string;
  amount: number;
};

export class CheckoutResult {
  constructor(
    public readonly order: Order,
    public readonly payment: PaymentSummary | null,
  ) {}
}
