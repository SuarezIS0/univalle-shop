import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UsersController } from './controllers/users.controller';
import { AuthController } from './controllers/auth.controller';
import { UserEntity, UserSchema } from './persistence/schemas/user.schema';
import { UserMongoRepository } from './persistence/repositories/user-mongo.repository';
import { BcryptPasswordAdapter } from './security/bcrypt-password.adapter';
import { JwtTokenAdapter } from './security/jwt-token.adapter';
import { JwtModule } from '@nestjs/jwt';
import { RegisterUserUseCase } from '../app/use-cases/register-user/register-user.use-case';
import { LoginUserUseCase } from '../app/use-cases/login-user/login-user.use-case';

@Module({
  imports: [
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET ?? 'dev-secret',
      signOptions: { expiresIn: '1h' },
    }),
    MongooseModule.forRoot(
      process.env.MONGO_URI ?? 'mongodb://localhost:27017/users-db',
    ),
    MongooseModule.forFeature([
      {
        name: UserEntity.name,
        schema: UserSchema,
      },
    ]),
  ],
  controllers: [UsersController, AuthController],
  providers: [
    RegisterUserUseCase,
    LoginUserUseCase,
    {
      provide: 'UserRepositoryPort',
      useClass: UserMongoRepository,
    },
    {
      provide: 'PasswordHasherPort',
      useClass: BcryptPasswordAdapter,
    },
    {
      provide: 'TokenManagerPort',
      useClass: JwtTokenAdapter,
    },
  ],
})
export class InfrastructureModule {}

