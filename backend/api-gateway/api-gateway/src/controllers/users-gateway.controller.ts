import { Body, Controller, Inject, Post } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Controller('users')
export class UsersGatewayController {
  constructor(
    @Inject(HttpService) private readonly http: HttpService,
  ) {}

  private readonly usersBaseUrl =
    process.env.USERS_SERVICE_URL ?? 'http://users-service:3001/api';

  @Post('register')
  async register(@Body() body: any) {
    const url = `${this.usersBaseUrl}/users/register`;
    const response$ = this.http.post(url, body);
    const { data } = await firstValueFrom(response$);
    return data;
  }
}

