import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CartController } from './controllers/cart.controller';
import { OrdersController } from './controllers/orders.controller';
import {
  CartEntity,
  CartSchema,
} from './persistence/schemas/cart.schema';
import {
  OrderEntity,
  OrderSchema,
} from './persistence/schemas/order.schema';
import { CartMongoRepository } from './persistence/repositories/cart-mongo.repository';
import { OrderMongoRepository } from './persistence/repositories/order-mongo.repository';
import { AddToCartUseCase } from '../app/use-cases/add-to-cart/add-to-cart.use-case';
import { GetCartUseCase } from '../app/use-cases/get-cart/get-cart.use-case';
import { CheckoutUseCase } from '../app/use-cases/checkout/checkout.use-case';

@Module({
  imports: [
    MongooseModule.forRoot(
      process.env.MONGO_URI ?? 'mongodb://localhost:27017/orders-db',
    ),
    MongooseModule.forFeature([
      { name: CartEntity.name, schema: CartSchema },
      { name: OrderEntity.name, schema: OrderSchema },
    ]),
  ],
  controllers: [CartController, OrdersController],
  providers: [
    AddToCartUseCase,
    GetCartUseCase,
    CheckoutUseCase,
    {
      provide: 'CartRepositoryPort',
      useClass: CartMongoRepository,
    },
    {
      provide: 'OrderRepositoryPort',
      useClass: OrderMongoRepository,
    },
  ],
})
export class InfrastructureModule {}

