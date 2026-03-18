import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ProductsController } from './controllers/products.controller';
import {
  ProductEntity,
  ProductSchema,
} from './persistence/schemas/product.schema';
import { ProductMongoRepository } from './persistence/repositories/product-mongo.repository';
import { CatalogSeed } from './seed/catalog.seed';
import { CreateProductUseCase } from '../app/use-cases/create-product/create-product.use-case';
import { ListProductsUseCase } from '../app/use-cases/list-products/list-products.use-case';

@Module({
  imports: [
    MongooseModule.forRoot(
      process.env.MONGO_URI ?? 'mongodb://localhost:27017/catalog-db',
    ),
    MongooseModule.forFeature([
      {
        name: ProductEntity.name,
        schema: ProductSchema,
      },
    ]),
  ],
  controllers: [ProductsController],
  providers: [
    CreateProductUseCase,
    ListProductsUseCase,
    {
      provide: 'ProductRepositoryPort',
      useClass: ProductMongoRepository,
    },
    CatalogSeed,
  ],
})
export class InfrastructureModule {}

