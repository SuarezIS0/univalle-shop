import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CartRepositoryPort } from '../../../domain/ports/cart-repository.port';
import { Cart, CartItem } from '../../../domain/entities/cart.entity';
import { CartDocument, CartEntity } from '../schemas/cart.schema';

@Injectable()
export class CartMongoRepository implements CartRepositoryPort {
  constructor(
    @InjectModel(CartEntity.name)
    private readonly cartModel: Model<CartDocument>,
  ) {}

  async findByUserId(userId: string): Promise<Cart | null> {
    const doc = await this.cartModel.findOne({ userId }).exec();
    if (!doc) return null;
    const items = doc.items.map(
      (i) => new CartItem(i.productId, i.quantity, i.price),
    );
    return new Cart(doc.userId, items);
  }

  async save(cart: Cart): Promise<Cart> {
    await this.cartModel.updateOne(
      { userId: cart.userId },
      {
        userId: cart.userId,
        items: cart.items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
          price: i.price,
        })),
      },
      { upsert: true },
    );
    return cart;
  }

  async clear(userId: string): Promise<void> {
    await this.cartModel.deleteOne({ userId }).exec();
  }
}

