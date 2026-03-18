import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type CartDocument = CartEntity & Document;

@Schema({ collection: 'carts' })
export class CartEntity {
  @Prop({ required: true, unique: true })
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
}

export const CartSchema = SchemaFactory.createForClass(CartEntity);

