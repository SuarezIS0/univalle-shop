import { Order } from '../entities/order.entity';

export interface OrderRepositoryPort {
  findByUserId(userId: string): Promise<Order[]>;
  save(order: Order): Promise<Order>;
}

