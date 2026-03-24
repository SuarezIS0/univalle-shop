import { Controller, Get, Inject, Param, Post } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Controller()
export class PaymentsGatewayController {
  constructor(
    @Inject(HttpService) private readonly http: HttpService,
  ) {}

  private readonly paymentsBaseUrl =
    process.env.PAYMENTS_SERVICE_URL ?? 'http://payments-service:3004/api';

  @Get('payments/order/:orderId')
  async byOrder(@Param('orderId') orderId: string) {
    const url = `${this.paymentsBaseUrl}/payments/order/${orderId}`;
    const response$ = this.http.get(url);
    const { data } = await firstValueFrom(response$);
    return data;
  }

  @Get('payments/:id')
  async getOne(@Param('id') id: string) {
    const url = `${this.paymentsBaseUrl}/payments/${id}`;
    const response$ = this.http.get(url);
    const { data } = await firstValueFrom(response$);
    return data;
  }

  /** Simula pago exitoso (entorno dev / demo). */
  @Post('payments/:id/confirm')
  async confirm(@Param('id') id: string) {
    const url = `${this.paymentsBaseUrl}/payments/${id}/confirm`;
    const response$ = this.http.post(url, {});
    const { data } = await firstValueFrom(response$);
    return data;
  }
}
