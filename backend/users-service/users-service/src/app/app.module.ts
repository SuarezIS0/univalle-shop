import { Module } from '@nestjs/common';
import { RegisterUserUseCase } from './use-cases/register-user/register-user.use-case';

@Module({
  providers: [RegisterUserUseCase],
  exports: [RegisterUserUseCase],
})
export class ApplicationModule {}

