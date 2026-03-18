import { Body, Controller, Get, Post } from '@nestjs/common';
import { CreateProductUseCase } from '../../app/use-cases/create-product/create-product.use-case';
import { ListProductsUseCase } from '../../app/use-cases/list-products/list-products.use-case';
import { CreateProductDto } from '../../app/use-cases/create-product/create-product.dto';
import { Product } from '../../domain/entities/product.entity';

@Controller('products')
export class ProductsController {
  constructor(
    private readonly createProductUseCase: CreateProductUseCase,
    private readonly listProductsUseCase: ListProductsUseCase,
  ) {}

  @Post()
  async create(@Body() dto: CreateProductDto): Promise<Product> {
    return this.createProductUseCase.execute(dto);
  }

  @Get()
  async findAll(): Promise<Product[]> {
    return this.listProductsUseCase.execute();
  }
}

