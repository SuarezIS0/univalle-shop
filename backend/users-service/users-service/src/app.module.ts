import { Module } from '@nestjs/common';
import { RegisterUserUseCase } from './app/use-cases/register-user/register-user.use-case';
import { LoginUserUseCase } from './app/use-cases/login-user/login-user.use-case';

@Module({
  providers: [RegisterUserUseCase, LoginUserUseCase],
  exports: [RegisterUserUseCase, LoginUserUseCase],
})
export class ApplicationModule {}
