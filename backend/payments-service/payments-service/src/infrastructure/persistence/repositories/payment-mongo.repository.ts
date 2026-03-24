import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Payment } from '../../../domain/entities/payment.entity';
import { PaymentDocument, PaymentEntity } from '../schemas/payment.schema';

@Injectable()
export class PaymentMongoRepository {
  constructor(
    @InjectModel(PaymentEntity.name)
    private readonly model: Model<PaymentDocument>,
  ) {}

  async save(payment: Payment): Promise<Payment> {
    await this.model.updateOne(
      { id: payment.id },
      {
        id: payment.id,
        orderId: payment.orderId,
        userId: payment.userId,
        amount: payment.amount,
        status: payment.status,
        createdAt: payment.createdAt,
      },
      { upsert: true },
    );
    return payment;
  }

  async findById(id: string): Promise<Payment | null> {
    const doc = await this.model.findOne({ id }).exec();
    return doc ? this.toDomain(doc) : null;
  }

  async findByOrderId(orderId: string): Promise<Payment | null> {
    const doc = await this.model.findOne({ orderId }).exec();
    return doc ? this.toDomain(doc) : null;
  }

  private toDomain(doc: PaymentDocument): Payment {
    return new Payment(
      doc.id,
      doc.orderId,
      doc.userId,
      doc.amount,
      doc.status as Payment['status'],
      doc.createdAt,
    );
  }
}
