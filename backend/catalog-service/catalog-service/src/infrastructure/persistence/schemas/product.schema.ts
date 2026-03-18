import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type ProductDocument = ProductEntity & Document;

@Schema({ collection: 'products' })
export class ProductEntity {
  @Prop({ required: true, unique: true })
  id!: string;

  @Prop({ required: true })
  name!: string;

  @Prop({ required: true })
  description!: string;

  @Prop({ required: true })
  price!: number;

  @Prop({ required: true })
  stock!: number;

  @Prop({ required: true })
  categoryId!: string;

  @Prop()
  imageUrl?: string;
}

export const ProductSchema = SchemaFactory.createForClass(ProductEntity);

