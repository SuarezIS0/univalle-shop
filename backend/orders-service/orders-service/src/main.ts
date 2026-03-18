import { NestFactory } from '@nestjs/core';
import { OrdersModule } from './orders.module';

async function bootstrap() {
  const app = await NestFactory.create(OrdersModule);
  app.setGlobalPrefix('api');
  await app.listen(process.env.PORT ?? 3003);
}

bootstrap();
