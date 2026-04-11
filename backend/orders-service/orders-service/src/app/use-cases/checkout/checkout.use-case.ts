import { Inject, Injectable, BadRequestException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import type { CartRepositoryPort } from '../../../domain/ports/cart-repository.port';
import type { OrderRepositoryPort } from '../../../domain/ports/order-repository.port';
import { Order, OrderItem } from '../../../domain/entities/order.entity';
import { randomUUID } from 'crypto';
import { CheckoutResult, type PaymentSummary } from './checkout-result';
import { CheckoutSagaOrchestrator } from '../../infrastructure/saga/checkout-saga-orchestrator';

@Injectable()
export class CheckoutUseCase {
  constructor(
    @Inject('CartRepositoryPort')
    private readonly cartRepository: CartRepositoryPort,
    @Inject('OrderRepositoryPort')
    private readonly orderRepository: OrderRepositoryPort,
    @Inject(CheckoutSagaOrchestrator)
    private readonly checkoutSaga: CheckoutSagaOrchestrator,
  ) {}

  async execute(userId: string): Promise<CheckoutResult> {
    const cart = await this.cartRepository.findByUserId(userId);
    if (!cart || cart.items.length === 0) {
      throw new BadRequestException('El carrito está vacío');
    }

    // Calcular total
    const total = cart.items.reduce(
      (acc, item) => acc + item.price * item.quantity,
      0,
    );

    // Ejecutar el patrón SAGA para garantizar consistencia distribuida
    console.log('[CheckoutUseCase] Executing checkout SAGA...');
    const sagaState = await this.checkoutSaga.executeCheckout(
      userId,
      cart.items,
      total,
    );

    // Obtener la orden confirmada con el paymentId
    const finalOrder = await this.orderRepository.findById(sagaState.orderId);
    if (!finalOrder) {
      throw new BadRequestException('Order not found after SAGA execution');
    }

    const paymentSummary: PaymentSummary | null = finalOrder.paymentId
      ? {
          id: finalOrder.paymentId,
          status: 'CONFIRMED',
          amount: finalOrder.total,
        }
      : null;

    return new CheckoutResult(finalOrder, paymentSummary);
  }
}

