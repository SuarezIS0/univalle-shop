import {
  BadRequestException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { LoginUserDto } from './login-user.dto';
import type { UserRepositoryPort } from '../../../domain/ports/user-repository.port';
import type { PasswordHasherPort } from '../../../domain/ports/password-hasher.port';
import type { TokenManagerPort } from '../../../domain/ports/token-manager.port';

@Injectable()
export class LoginUserUseCase {
  constructor(
    @Inject('UserRepositoryPort')
    private readonly userRepository: UserRepositoryPort,
    @Inject('PasswordHasherPort')
    private readonly passwordHasher: PasswordHasherPort,
    @Inject('TokenManagerPort')
    private readonly tokenManager: TokenManagerPort,
  ) {}

  async execute(dto: LoginUserDto): Promise<{ accessToken: string }> {
    const user = await this.userRepository.findByEmail(dto.email);
    if (!user) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const valid = await this.passwordHasher.compare(
      dto.password,
      user.passwordHash,
    );
    if (!valid) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = await this.tokenManager.sign(payload);
    return { accessToken };
  }
}

