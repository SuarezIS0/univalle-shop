import { NestFactory } from '@nestjs/core';
import { CatalogModule } from './catalog.module';

async function bootstrap() {
  const app = await NestFactory.create(CatalogModule);
  app.setGlobalPrefix('api');
  await app.listen(process.env.PORT ?? 3002);
}

bootstrap();
