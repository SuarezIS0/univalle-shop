import { Inject, Injectable, BadRequestException } from '@nestjs/common';
import { RegisterUserDto } from './register-user.dto';
import type { UserRepositoryPort } from '../../../domain/ports/user-repository.port';
import { User } from '../../../domain/entities/user.entity';
import { randomUUID } from 'crypto';
import type { PasswordHasherPort } from '../../../domain/ports/password-hasher.port';

@Injectable()
export class RegisterUserUseCase {
  constructor(
    @Inject('UserRepositoryPort')
    private readonly userRepository: UserRepositoryPort,
    @Inject('PasswordHasherPort')
    private readonly passwordHasher: PasswordHasherPort,
  ) {}

  async execute(dto: RegisterUserDto): Promise<User> {
    const existing = await this.userRepository.findByEmail(dto.email);
    if (existing) {
      throw new BadRequestException('El correo ya está registrado');
    }

    const passwordHash = await this.passwordHasher.hash(dto.password);
    const user = new User(
      randomUUID(),
      dto.email,
      dto.name,
      dto.role,
      passwordHash,
    );

    return this.userRepository.save(user);
  }
}

