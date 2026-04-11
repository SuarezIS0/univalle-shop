import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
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
import { RemoveFromCartUseCase } from '../app/use-cases/remove-from-cart/remove-from-cart.use-case';
import { UpdateCartItemUseCase } from '../app/use-cases/update-cart-item/update-cart-item.use-case';
import { CheckoutUseCase } from '../app/use-cases/checkout/checkout.use-case';
import { UpdateOrderStatusUseCase } from '../app/use-cases/update-order-status/update-order-status.use-case';
import { CheckoutSagaOrchestrator } from './saga/checkout-saga-orchestrator';

@Module({
  imports: [
    HttpModule.register({ timeout: 10000, maxRedirects: 3 }),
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
    RemoveFromCartUseCase,
    UpdateCartItemUseCase,
    CheckoutUseCase,
    UpdateOrderStatusUseCase,
    CheckoutSagaOrchestrator,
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


