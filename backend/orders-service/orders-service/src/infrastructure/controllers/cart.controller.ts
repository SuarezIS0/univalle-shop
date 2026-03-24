import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { AddToCartUseCase } from '../../app/use-cases/add-to-cart/add-to-cart.use-case';
import { GetCartUseCase } from '../../app/use-cases/get-cart/get-cart.use-case';
import { RemoveFromCartUseCase } from '../../app/use-cases/remove-from-cart/remove-from-cart.use-case';
import { UpdateCartItemUseCase } from '../../app/use-cases/update-cart-item/update-cart-item.use-case';
import { AddToCartDto } from '../../app/use-cases/add-to-cart/add-to-cart.dto';
import { Cart } from '../../domain/entities/cart.entity';

@Controller('cart')
export class CartController {
  constructor(
    private readonly addToCartUseCase: AddToCartUseCase,
    private readonly getCartUseCase: GetCartUseCase,
    private readonly removeFromCartUseCase: RemoveFromCartUseCase,
    private readonly updateCartItemUseCase: UpdateCartItemUseCase,
  ) {}

  @Post('items')
  async addItem(@Body() dto: AddToCartDto): Promise<Cart> {
    return this.addToCartUseCase.execute(dto);
  }

  @Get(':userId')
  async getCart(@Param('userId') userId: string): Promise<Cart | null> {
    return this.getCartUseCase.execute(userId);
  }

  @Delete(':userId/items/:productId')
  async removeItem(
    @Param('userId') userId: string,
    @Param('productId') productId: string,
  ): Promise<Cart> {
    return this.removeFromCartUseCase.execute(userId, productId);
  }

  @Patch(':userId/items/:productId')
  async updateItem(
    @Param('userId') userId: string,
    @Param('productId') productId: string,
    @Body('quantity') quantity: number,
  ): Promise<Cart> {
    return this.updateCartItemUseCase.execute(userId, productId, quantity);
  }
}
