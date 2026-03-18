import { Body, Controller, Post } from '@nestjs/common';
import { LoginUserUseCase } from '../../app/use-cases/login-user/login-user.use-case';
import { LoginUserDto } from '../../app/use-cases/login-user/login-user.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly loginUserUseCase: LoginUserUseCase) {}

  @Post('login')
  async login(@Body() dto: LoginUserDto): Promise<{ accessToken: string }> {
    return this.loginUserUseCase.execute(dto);
  }
}

