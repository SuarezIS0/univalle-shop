import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { UsersGatewayController } from './controllers/users-gateway.controller';
import { AuthGatewayController } from './controllers/auth-gateway.controller';
import { CatalogGatewayController } from './controllers/catalog-gateway.controller';
import { OrdersGatewayController } from './controllers/orders-gateway.controller';

@Module({
  imports: [HttpModule],
  controllers: [
    UsersGatewayController,
    AuthGatewayController,
    CatalogGatewayController,
    OrdersGatewayController,
  ],
  providers: [],
})
export class AppModule {}
