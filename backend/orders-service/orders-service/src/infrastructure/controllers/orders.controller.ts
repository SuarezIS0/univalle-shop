import { Controller, Get, Param, Post, Inject } from '@nestjs/common';
import { CheckoutUseCase } from '../../app/use-cases/checkout/checkout.use-case';
import { Order } from '../../domain/entities/order.entity';
import type { OrderRepositoryPort } from '../../domain/ports/order-repository.port';

@Controller('orders')
export class OrdersController {
  constructor(
    private readonly checkoutUseCase: CheckoutUseCase,
    @Inject('OrderRepositoryPort')
    private readonly orderRepository: OrderRepositoryPort,
  ) {}

  @Post(':userId/checkout')
  async checkout(@Param('userId') userId: string): Promise<Order> {
    return this.checkoutUseCase.execute(userId);
  }

  @Get('user/:userId')
  async getOrders(@Param('userId') userId: string): Promise<Order[]> {
    return this.orderRepository.findByUserId(userId);
  }
}