import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { AddToCartUseCase } from '../../app/use-cases/add-to-cart/add-to-cart.use-case';
import { GetCartUseCase } from '../../app/use-cases/get-cart/get-cart.use-case';
import { AddToCartDto } from '../../app/use-cases/add-to-cart/add-to-cart.dto';
import { Cart } from '../../domain/entities/cart.entity';

@Controller('cart')
export class CartController {
  constructor(
    private readonly addToCartUseCase: AddToCartUseCase,
    private readonly getCartUseCase: GetCartUseCase,
  ) {}

  @Post('items')
  async addItem(@Body() dto: AddToCartDto): Promise<Cart> {
    return this.addToCartUseCase.execute(dto);
  }

  @Get(':userId')
  async getCart(@Param('userId') userId: string): Promise<Cart | null> {
    return this.getCartUseCase.execute(userId);
  }
}

