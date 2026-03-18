import { Inject, Injectable } from '@nestjs/common';
import type { CartRepositoryPort } from '../../../domain/ports/cart-repository.port';
import { Cart } from '../../../domain/entities/cart.entity';

@Injectable()
export class GetCartUseCase {
  constructor(
    @Inject('CartRepositoryPort')
    private readonly cartRepository: CartRepositoryPort,
  ) {}

  async execute(userId: string): Promise<Cart | null> {
    return this.cartRepository.findByUserId(userId);
  }
}

