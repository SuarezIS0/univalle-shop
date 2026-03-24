import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Inject,
} from '@nestjs/common';
import { CheckoutUseCase } from '../../app/use-cases/checkout/checkout.use-case';
import { UpdateOrderStatusUseCase } from '../../app/use-cases/update-order-status/update-order-status.use-case';
import { Order } from '../../domain/entities/order.entity';
import type { OrderRepositoryPort } from '../../domain/ports/order-repository.port';
import { CheckoutResult } from '../../app/use-cases/checkout/checkout-result';

@Controller('orders')
export class OrdersController {
  constructor(
    private readonly checkoutUseCase: CheckoutUseCase,
    private readonly updateOrderStatusUseCase: UpdateOrderStatusUseCase,
    @Inject('OrderRepositoryPort')
    private readonly orderRepository: OrderRepositoryPort,
  ) {}

  @Post(':userId/checkout')
  async checkout(@Param('userId') userId: string): Promise<CheckoutResult> {
    return this.checkoutUseCase.execute(userId);
  }

  @Get('user/:userId')
  async getOrders(@Param('userId') userId: string): Promise<Order[]> {
    return this.orderRepository.findByUserId(userId);
  }

  /** Llamado por payments-service al confirmar un pago (integración interna). */
  @Patch(':orderId/status')
  async patchStatus(
    @Param('orderId') orderId: string,
    @Body() body: { status: Order['status'] },
  ): Promise<Order> {
    return this.updateOrderStatusUseCase.execute(orderId, body.status);
  }
}
