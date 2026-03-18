import { Module } from '@nestjs/common';
import { CreateProductUseCase } from './use-cases/create-product/create-product.use-case';
import { ListProductsUseCase } from './use-cases/list-products/list-products.use-case';

@Module({
  providers: [CreateProductUseCase, ListProductsUseCase],
  exports: [CreateProductUseCase, ListProductsUseCase],
})
export class ApplicationModule {}

