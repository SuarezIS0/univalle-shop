import { Module } from '@nestjs/common';
import { AddToCartUseCase } from './use-cases/add-to-cart/add-to-cart.use-case';
import { GetCartUseCase } from './use-cases/get-cart/get-cart.use-case';
import { CheckoutUseCase } from './use-cases/checkout/checkout.use-case';

@Module({
  providers: [AddToCartUseCase, GetCartUseCase, CheckoutUseCase],
  exports: [AddToCartUseCase, GetCartUseCase, CheckoutUseCase],
})
export class ApplicationModule {}

