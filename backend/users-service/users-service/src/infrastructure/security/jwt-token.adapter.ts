import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { TokenManagerPort } from '../../domain/ports/token-manager.port';

@Injectable()
export class JwtTokenAdapter implements TokenManagerPort {
  constructor(private readonly jwtService: JwtService) {}

  async sign(payload: Record<string, unknown>): Promise<string> {
    return this.jwtService.signAsync(payload);
  }

  async verify<T extends object = any>(token: string): Promise<T> {
    return this.jwtService.verifyAsync<T>(token);
  }
}

