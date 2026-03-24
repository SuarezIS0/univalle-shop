import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type PaymentDocument = PaymentEntity & Document;

@Schema({ collection: 'payments' })
export class PaymentEntity {
  @Prop({ required: true, unique: true })
  id!: string;

  @Prop({ required: true, index: true })
  orderId!: string;

  @Prop({ required: true })
  userId!: string;

  @Prop({ required: true })
  amount!: number;

  @Prop({ required: true, enum: ['PENDING', 'COMPLETED', 'FAILED'] })
  status!: string;

  @Prop({ required: true })
  createdAt!: Date;
}

export const PaymentSchema = SchemaFactory.createForClass(PaymentEntity);
