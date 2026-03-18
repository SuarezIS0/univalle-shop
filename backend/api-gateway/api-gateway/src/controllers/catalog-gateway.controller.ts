import { Body, Controller, Get, Inject, Post } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Controller('products')
export class CatalogGatewayController {
  constructor(
    @Inject(HttpService) private readonly http: HttpService,
  ) {}

  private readonly catalogBaseUrl =
    process.env.CATALOG_SERVICE_URL ?? 'http://catalog-service:3002/api';

  @Post()
  async create(@Body() body: any) {
    const url = `${this.catalogBaseUrl}/products`;
    const response$ = this.http.post(url, body);
    const { data } = await firstValueFrom(response$);
    return data;
  }

  @Get()
  async list() {
    const url = `${this.catalogBaseUrl}/products`;
    const response$ = this.http.get(url);
    const { data } = await firstValueFrom(response$);
    return data;
  }
}

