import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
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
    const { data } = await firstValueFrom(this.http.post(url, body));
    return data;
  }

  @Get('cart/:userId')
  async getCart(@Param('userId') userId: string) {
    const url = `${this.ordersBaseUrl}/cart/${userId}`;
    const { data } = await firstValueFrom(this.http.get(url));
    return data;
  }

  @Delete('cart/:userId/items/:productId')
  async removeFromCart(
    @Param('userId') userId: string,
    @Param('productId') productId: string,
  ) {
    const url = `${this.ordersBaseUrl}/cart/${userId}/items/${productId}`;
    const { data } = await firstValueFrom(this.http.delete(url));
    return data;
  }

  @Patch('cart/:userId/items/:productId')
  async updateCartItem(
    @Param('userId') userId: string,
    @Param('productId') productId: string,
    @Body() body: any,
  ) {
    const url = `${this.ordersBaseUrl}/cart/${userId}/items/${productId}`;
    const { data } = await firstValueFrom(this.http.patch(url, body));
    return data;
  }

  @Post('orders/:userId/checkout')
  async checkout(@Param('userId') userId: string) {
    const url = `${this.ordersBaseUrl}/orders/${userId}/checkout`;
    const { data } = await firstValueFrom(this.http.post(url, {}));
    return data;
  }

  @Get('orders/user/:userId')
  async listOrders(@Param('userId') userId: string) {
    const url = `${this.ordersBaseUrl}/orders/user/${userId}`;
    const { data } = await firstValueFrom(this.http.get(url));
    return data;
  }
}
