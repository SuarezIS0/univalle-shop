import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { PaymentService } from '../../app/payment.service';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post()
  create(
    @Body() body: { orderId: string; userId: string; amount: number },
  ) {
    return this.paymentService.create(body);
  }

  @Get('order/:orderId')
  findByOrder(@Param('orderId') orderId: string) {
    return this.paymentService.findByOrderId(orderId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.paymentService.findById(id);
  }

  @Post(':id/confirm')
  confirm(@Param('id') id: string) {
    return this.paymentService.confirm(id);
  }
}
