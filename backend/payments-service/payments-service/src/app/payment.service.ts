import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { randomUUID } from 'crypto';
import { Payment } from '../domain/entities/payment.entity';
import { PaymentMongoRepository } from '../infrastructure/persistence/repositories/payment-mongo.repository';

export type CreatePaymentDto = {
  orderId: string;
  userId: string;
  amount: number;
};

@Injectable()
export class PaymentService {
  private readonly ordersBaseUrl =
    process.env.ORDERS_SERVICE_URL ?? 'http://orders-service:3003/api';

  constructor(
    private readonly repo: PaymentMongoRepository,
    private readonly http: HttpService,
  ) {}

  async create(dto: CreatePaymentDto): Promise<Payment> {
    if (!dto.orderId || !dto.userId) {
      throw new BadRequestException('orderId y userId son obligatorios');
    }
    if (typeof dto.amount !== 'number' || dto.amount <= 0) {
      throw new BadRequestException('amount debe ser mayor que 0');
    }
    const existing = await this.repo.findByOrderId(dto.orderId);
    if (existing) {
      return existing;
    }
    const payment = new Payment(
      randomUUID(),
      dto.orderId,
      dto.userId,
      dto.amount,
      'PENDING',
      new Date(),
    );
    return this.repo.save(payment);
  }

  async findById(id: string): Promise<Payment> {
    const p = await this.repo.findById(id);
    if (!p) throw new NotFoundException('Pago no encontrado');
    return p;
  }

  async findByOrderId(orderId: string): Promise<Payment | null> {
    return this.repo.findByOrderId(orderId);
  }

  /**
   * Simula captura exitosa (dev). Marca el pago COMPLETED y notifica a orders → PAID.
   */
  async confirm(id: string): Promise<Payment> {
    const current = await this.repo.findById(id);
    if (!current) throw new NotFoundException('Pago no encontrado');
    if (current.status === 'COMPLETED') {
      return current;
    }
    if (current.status === 'FAILED') {
      throw new BadRequestException('El pago ya fue rechazado');
    }
    const completed = new Payment(
      current.id,
      current.orderId,
      current.userId,
      current.amount,
      'COMPLETED',
      current.createdAt,
    );
    await this.repo.save(completed);

    try {
      const url = `${this.ordersBaseUrl}/orders/${current.orderId}/status`;
      await firstValueFrom(
        this.http.patch(url, { status: 'PAID' }, { timeout: 5000 }),
      );
    } catch (err) {
      // El pago quedó COMPLETED localmente; el pedido puede reintentarse manualmente
      console.error(
        '[payments-service] No se pudo actualizar el pedido a PAID:',
        err,
      );
    }

    return completed;
  }
}
