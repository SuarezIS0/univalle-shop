import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Order } from '../../../domain/entities/order.entity';
import type { OrderRepositoryPort } from '../../../domain/ports/order-repository.port';

const ALLOWED: Order['status'][] = ['PENDING', 'PAID', 'CANCELLED'];

@Injectable()
export class UpdateOrderStatusUseCase {
  constructor(
    @Inject('OrderRepositoryPort')
    private readonly orderRepository: OrderRepositoryPort,
  ) {}

  async execute(
    orderId: string,
    status: Order['status'],
  ): Promise<Order> {
    if (!ALLOWED.includes(status)) {
      throw new BadRequestException('Estado de pedido no válido');
    }
    const updated = await this.orderRepository.updateStatus(orderId, status);
    if (!updated) {
      throw new NotFoundException('Pedido no encontrado');
    }
    return updated;
  }
}
