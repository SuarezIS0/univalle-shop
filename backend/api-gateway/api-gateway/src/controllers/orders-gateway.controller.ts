import { Body, Controller, Get, Inject, Param, Post } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Controller()
export class OrdersGatewayController {
  constructor(
    @Inject(HttpService) private readonly http: HttpService,
  ) {}

  private readonly ordersBaseUrl =
    process.env.ORDERS_SERVICE_URL ?? 'http://orders-service:3003/api';

  @Post('cart/items')
  async addToCart(@Body() body: any) {
    const url = `${this.ordersBaseUrl}/cart/items`;
    const response$ = this.http.post(url, body);
    const { data } = await firstValueFrom(response$);
    return data;
  }

  @Get('cart/:userId')
  async getCart(@Param('userId') userId: string) {
    const url = `${this.ordersBaseUrl}/cart/${userId}`;
    const response$ = this.http.get(url);
    const { data } = await firstValueFrom(response$);
    return data;
  }

  @Post('orders/:userId/checkout')
  async checkout(@Param('userId') userId: string) {
    const url = `${this.ordersBaseUrl}/orders/${userId}/checkout`;
    const response$ = this.http.post(url, {});
    const { data } = await firstValueFrom(response$);
    return data;
  }

  @Get('orders/user/:userId')
  async listOrders(@Param('userId') userId: string) {
    const url = `${this.ordersBaseUrl}/orders/user/${userId}`;
    const response$ = this.http.get(url);
    const { data } = await firstValueFrom(response$);
    return data;
  }
}

