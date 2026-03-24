import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type OrderDocument = OrderEntity & Document;

@Schema({ collection: 'orders' })
export class OrderEntity {
  @Prop({ required: true, unique: true })
  id!: string;

  @Prop({ required: true })
  userId!: string;

  @Prop({
    type: [
      {
        productId: { type: String, required: true },
        quantity: { type: Number, required: true },
        price: { type: Number, required: true },
      },
    ],
    default: [],
  })
  items!: {
    productId: string;
    quantity: number;
    price: number;
  }[];

  @Prop({ required: true })
  total!: number;

  @Prop({ required: true, enum: ['PENDING', 'PAID', 'CANCELLED'] })
  status!: string;

  @Prop({ required: true })
  createdAt!: Date;

  @Prop({ required: false })
  paymentId?: string;
}

export const OrderSchema = SchemaFactory.createForClass(OrderEntity);

