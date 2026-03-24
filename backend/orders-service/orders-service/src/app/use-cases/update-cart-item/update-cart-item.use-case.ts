import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { CartRepositoryPort } from '../../../domain/ports/cart-repository.port';
import { Cart } from '../../../domain/entities/cart.entity';

@Injectable()
export class UpdateCartItemUseCase {
  constructor(
    @Inject('CartRepositoryPort')
    private readonly cartRepository: CartRepositoryPort,
  ) {}

  async execute(
    userId: string,
    productId: string,
    quantity: number,
  ): Promise<Cart> {
    if (quantity < 1) {
      throw new BadRequestException('La cantidad debe ser al menos 1');
    }

    const cart = await this.cartRepository.findByUserId(userId);
    if (!cart) {
      throw new NotFoundException('Carrito no encontrado');
    }

    const item = cart.items.find((i) => i.productId === productId);
    if (!item) {
      throw new NotFoundException('Producto no encontrado en el carrito');
    }

    item.quantity = quantity;

    return this.cartRepository.save(cart);
  }
}
