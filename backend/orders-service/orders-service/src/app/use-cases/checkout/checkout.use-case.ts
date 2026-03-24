import { Inject, Injectable, BadRequestException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import type { CartRepositoryPort } from '../../../domain/ports/cart-repository.port';
import type { OrderRepositoryPort } from '../../../domain/ports/order-repository.port';
import { Order, OrderItem } from '../../../domain/entities/order.entity';
import { randomUUID } from 'crypto';
import { CheckoutResult, type PaymentSummary } from './checkout-result';

@Injectable()
export class CheckoutUseCase {
  private readonly paymentsBaseUrl =
    process.env.PAYMENTS_SERVICE_URL ?? 'http://payments-service:3004/api';

  constructor(
    @Inject('CartRepositoryPort')
    private readonly cartRepository: CartRepositoryPort,
    @Inject('OrderRepositoryPort')
    private readonly orderRepository: OrderRepositoryPort,
    private readonly http: HttpService,
  ) {}

  async execute(userId: string): Promise<CheckoutResult> {
    const cart = await this.cartRepository.findByUserId(userId);
    if (!cart || cart.items.length === 0) {
      throw new BadRequestException('El carrito está vacío');
    }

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
      null,
    );

    const saved = await this.orderRepository.save(order);
    await this.cartRepository.clear(userId);

    const payment = await this.registerPayment(saved);
    if (payment) {
      const linked = new Order(
        saved.id,
        saved.userId,
        saved.items,
        saved.total,
        saved.status,
        saved.createdAt,
        payment.id,
      );
      await this.orderRepository.save(linked);
      return new CheckoutResult(linked, payment);
    }

    return new CheckoutResult(saved, null);
  }

  private async registerPayment(order: Order): Promise<PaymentSummary | null> {
    try {
      const { data } = await firstValueFrom(
        this.http.post<{
          id: string;
          status: string;
          amount: number;
        }>(
          `${this.paymentsBaseUrl}/payments`,
          {
            orderId: order.id,
            userId: order.userId,
            amount: order.total,
          },
          { timeout: 8000 },
        ),
      );
      if (!data?.id) return null;
      return {
        id: data.id,
        status: data.status,
        amount: data.amount,
      };
    } catch (err) {
      console.error(
        '[orders-service] payments-service no disponible, pedido sin paymentId:',
        err,
      );
      return null;
    }
  }
}
