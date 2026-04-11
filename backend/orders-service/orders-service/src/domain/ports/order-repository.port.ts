import { Order } from '../entities/order.entity';

export interface OrderRepositoryPort {
  findByUserId(userId: string): Promise<Order[]>;
  findById(orderId: string): Promise<Order | null>;
  save(order: Order): Promise<Order>;
  updateStatus(
    orderId: string,
    status: Order['status'],
  ): Promise<Order | null>;
  deleteById(orderId: string): Promise<void>;
}

