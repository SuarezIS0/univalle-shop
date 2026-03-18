import { Body, Controller, Post } from '@nestjs/common';
import { RegisterUserUseCase } from '../../app/use-cases/register-user/register-user.use-case';
import { RegisterUserDto } from '../../app/use-cases/register-user/register-user.dto';
import { User } from '../../domain/entities/user.entity';

@Controller('users')
export class UsersController {
  constructor(
    private readonly registerUserUseCase: RegisterUserUseCase,
  ) {}

  @Post('register')
  async register(@Body() dto: RegisterUserDto): Promise<User> {
    return this.registerUserUseCase.execute(dto);
  }
}

