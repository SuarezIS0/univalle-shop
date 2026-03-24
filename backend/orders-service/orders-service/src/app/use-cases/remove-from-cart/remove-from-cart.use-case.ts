import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { CartRepositoryPort } from '../../../domain/ports/cart-repository.port';
import { Cart } from '../../../domain/entities/cart.entity';

@Injectable()
export class RemoveFromCartUseCase {
  constructor(
    @Inject('CartRepositoryPort')
    private readonly cartRepository: CartRepositoryPort,
  ) {}

  async execute(userId: string, productId: string): Promise<Cart> {
    const cart = await this.cartRepository.findByUserId(userId);
    if (!cart) {
      throw new NotFoundException('Carrito no encontrado');
    }

    cart.items = cart.items.filter((i) => i.productId !== productId);

    return this.cartRepository.save(cart);
  }
}
