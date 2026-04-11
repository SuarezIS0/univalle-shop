/**
 * Implementación concreta del patrón SAGA para Checkout
 * Esta clase implementa los pasos del SAGA coordinando entre:
 * - Orders Service (crear/eliminar órdenes)
 * - Payments Service (registrar/cancelar pagos)
 * - Cart (limpiar/restaurar)
 */

import { Inject, Injectable, BadRequestException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { CheckoutSaga, CheckoutSagaState } from '../../domain/saga/checkout-saga';
import type { CartRepositoryPort } from '../../domain/ports/cart-repository.port';
import type { OrderRepositoryPort } from '../../domain/ports/order-repository.port';
import { Order, OrderItem } from '../../domain/entities/order.entity';
import { randomUUID } from 'crypto';

@Injectable()
export class CheckoutSagaOrchestrator extends CheckoutSaga {
  private readonly paymentsBaseUrl =
    process.env.PAYMENTS_SERVICE_URL ?? 'http://payments-service:3004/api';

  // Almacenamiento temporal para compensaciones
  private cartBackup: Map<
    string,
    Array<{ productId: string; quantity: number; price: number }>
  > = new Map();

  constructor(
    @Inject('CartRepositoryPort')
    private readonly cartRepository: CartRepositoryPort,
    @Inject('OrderRepositoryPort')
    private readonly orderRepository: OrderRepositoryPort,
    private readonly http: HttpService,
  ) {
    super();
  }

  /**
   * PASO 1: Crear orden
   */
  async createOrder(
    userId: string,
    items: Array<{ productId: string; quantity: number; price: number }>,
    total: number,
  ): Promise<{ id: string }> {
    console.log(`[CheckoutSaga] Creating order for user ${userId}`);

    const orderItems: OrderItem[] = items.map(
      (i) => new OrderItem(i.productId, i.quantity, i.price),
    );

    const order = new Order(
      randomUUID(),
      userId,
      orderItems,
      total,
      'PENDING',
      new Date(),
      null,
    );

    const saved = await this.orderRepository.save(order);
    console.log(`[CheckoutSaga] Order created with ID: ${saved.id}`);
    return { id: saved.id };
  }

  /**
   * COMPENSACIÓN PASO 1: Eliminar orden
   */
  async compensateOrderCreation(orderId: string): Promise<void> {
    console.log(`[CheckoutSaga] Compensating: Deleting order ${orderId}`);
    try {
      // Nota: Aquí asumimos un método delete en el repositorio
      // Si no existe, se puede actualizar el estado a CANCELLED
      await this.orderRepository.deleteById(orderId);
    } catch (error) {
      console.error(`[CheckoutSaga] Failed to delete order ${orderId}:`, error);
      throw error;
    }
  }

  /**
   * PASO 2: Registrar pago en payments-service
   */
  async registerPayment(
    orderId: string,
    userId: string,
    amount: number,
  ): Promise<{ id: string; status: string }> {
    console.log(
      `[CheckoutSaga] Registering payment for order ${orderId}, amount: ${amount}`,
    );

    try {
      const { data } = await firstValueFrom(
        this.http.post<{
          id: string;
          status: string;
          amount: number;
        }>(
          `${this.paymentsBaseUrl}/payments`,
          {
            orderId,
            userId,
            amount,
          },
          { timeout: 8000 },
        ),
      );

      if (!data?.id) {
        throw new BadRequestException('Invalid payment response');
      }

      console.log(
        `[CheckoutSaga] Payment registered with ID: ${data.id}, status: ${data.status}`,
      );
      return { id: data.id, status: data.status };
    } catch (error) {
      console.error('[CheckoutSaga] Failed to register payment:', error);
      throw new BadRequestException(
        'Payment service unavailable or payment failed',
      );
    }
  }

  /**
   * COMPENSACIÓN PASO 2: Cancelar pago
   * Nota: Esto requiere que payments-service tenga un endpoint para cancelar
   */
  async compensatePayment(paymentId: string): Promise<void> {
    console.log(`[CheckoutSaga] Compensating: Cancelling payment ${paymentId}`);

    try {
      await firstValueFrom(
        this.http.post(
          `${this.paymentsBaseUrl}/payments/${paymentId}/cancel`,
          {},
          { timeout: 5000 },
        ),
      );
      console.log(`[CheckoutSaga] Payment ${paymentId} cancelled successfully`);
    } catch (error) {
      console.error(
        `[CheckoutSaga] Failed to cancel payment ${paymentId}:`,
        error,
      );
      // Lanzar error para que quede registrado que la compensación falló
      throw error;
    }
  }

  /**
   * PASO 3: Limpiar carrito
   */
  async clearCart(userId: string): Promise<void> {
    console.log(`[CheckoutSaga] Clearing cart for user ${userId}`);

    // Hacer backup del carrito antes de borrarlo (para compensación)
    const cart = await this.cartRepository.findByUserId(userId);
    if (cart) {
      this.cartBackup.set(userId, cart.items);
    }

    await this.cartRepository.clear(userId);
    console.log(`[CheckoutSaga] Cart cleared for user ${userId}`);
  }

  /**
   * COMPENSACIÓN PASO 3: Restaurar carrito
   */
  async compensateClearCart(userId: string): Promise<void> {
    console.log(
      `[CheckoutSaga] Compensating: Restoring cart for user ${userId}`,
    );

    const backup = this.cartBackup.get(userId);
    if (backup) {
      // Aquí se agregarían los items de vuelta al carrito
      // Esto depende de la interfaz del CartRepository
      console.log(
        `[CheckoutSaga] Cart items backed up, but restore not implemented`,
      );
      // await this.cartRepository.addItems(userId, backup);
    }
  }

  /**
   * PASO 4: Confirmar orden
   */
  async confirmOrder(orderId: string, paymentId: string): Promise<void> {
    console.log(
      `[CheckoutSaga] Confirming order ${orderId} with payment ${paymentId}`,
    );

    const order = await this.orderRepository.findById(orderId);
    if (!order) {
      throw new BadRequestException('Order not found');
    }

    const confirmedOrder = new Order(
      order.id,
      order.userId,
      order.items,
      order.total,
      'CONFIRMED',
      order.createdAt,
      paymentId,
    );

    await this.orderRepository.save(confirmedOrder);
    console.log(`[CheckoutSaga] Order ${orderId} confirmed successfully`);
  }

  /**
   * Método principal que ejecuta el SAGA completo
   */
  async executeCheckout(
    userId: string,
    items: Array<{ productId: string; quantity: number; price: number }>,
    total: number,
  ): Promise<CheckoutSagaState> {
    return this.executeCheckoutSaga(userId, items, total);
  }
}
