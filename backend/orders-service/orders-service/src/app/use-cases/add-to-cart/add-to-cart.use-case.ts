import { Inject, Injectable } from '@nestjs/common';
import { AddToCartDto } from './add-to-cart.dto';
import type { CartRepositoryPort } from '../../../domain/ports/cart-repository.port';
import { Cart, CartItem } from '../../../domain/entities/cart.entity';

@Injectable()
export class AddToCartUseCase {
  constructor(
    @Inject('CartRepositoryPort')
    private readonly cartRepository: CartRepositoryPort,
  ) {}

  async execute(dto: AddToCartDto): Promise<Cart> {
    let cart = await this.cartRepository.findByUserId(dto.userId);
    if (!cart) {
      cart = new Cart(dto.userId, []);
    }

    const existingItem = cart.items.find(
      (i) => i.productId === dto.productId,
    );
    if (existingItem) {
      existingItem.quantity += dto.quantity;
    } else {
      cart.items.push(new CartItem(dto.productId, dto.quantity, dto.price));
    }

    return this.cartRepository.save(cart);
  }
}

