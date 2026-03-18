import { Inject, Injectable, BadRequestException } from '@nestjs/common';
import type { CartRepositoryPort } from '../../../domain/ports/cart-repository.port';
import type { OrderRepositoryPort } from '../../../domain/ports/order-repository.port';
import { Order, OrderItem } from '../../../domain/entities/order.entity';
import { randomUUID } from 'crypto';

@Injectable()
export class CheckoutUseCase {
  constructor(
    @Inject('CartRepositoryPort')
    private readonly cartRepository: CartRepositoryPort,
    @Inject('OrderRepositoryPort')
    private readonly orderRepository: OrderRepositoryPort,
  ) {}

  async execute(userId: string): Promise<Order> {
    const cart = await this.cartRepository.findByUserId(userId);
    if (!cart || cart.items.length === 0) {
      throw new BadRequestException('El carrito está vacío');
    }

    // En una versión más avanzada, aquí validaríamos stock llamando al catalog-service.
    const items: OrderItem[] = cart.items.map(
      (i) => new OrderItem(i.productId, i.quantity, i.price),
    );
    const total = items.reduce(
      (acc, item) => acc + item.price * item.quantity,
      0,
    );

    const order = new Order(
      randomUUID(),
      userId,
      items,
      total,
      'PENDING',
      new Date(),
    );

    const saved = await this.orderRepository.save(order);
    await this.cartRepository.clear(userId);
    return saved;
  }
}

