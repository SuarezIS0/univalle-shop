import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { MongooseModule } from '@nestjs/mongoose';
import { PaymentsController } from './controllers/payments.controller';
import { PaymentEntity, PaymentSchema } from './persistence/schemas/payment.schema';
import { PaymentMongoRepository } from './persistence/repositories/payment-mongo.repository';
import { PaymentService } from '../app/payment.service';

@Module({
  imports: [
    HttpModule.register({ timeout: 8000, maxRedirects: 3 }),
    MongooseModule.forRoot(
      process.env.MONGO_URI ?? 'mongodb://localhost:27017/payments-db',
    ),
    MongooseModule.forFeature([
      { name: PaymentEntity.name, schema: PaymentSchema },
    ]),
  ],
  controllers: [PaymentsController],
  providers: [PaymentMongoRepository, PaymentService],
})
export class InfrastructureModule {}
