import { Cart } from '../entities/cart.entity';

export interface CartRepositoryPort {
  findByUserId(userId: string): Promise<Cart | null>;
  save(cart: Cart): Promise<Cart>;
  clear(userId: string): Promise<void>;
}

