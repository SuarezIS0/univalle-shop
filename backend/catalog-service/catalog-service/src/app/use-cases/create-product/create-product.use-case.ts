import { Inject, Injectable } from '@nestjs/common';
import { CreateProductDto } from './create-product.dto';
import type { ProductRepositoryPort } from '../../../domain/ports/product-repository.port';
import { Product } from '../../../domain/entities/product.entity';
import { randomUUID } from 'crypto';

@Injectable()
export class CreateProductUseCase {
  constructor(
    @Inject('ProductRepositoryPort')
    private readonly productRepository: ProductRepositoryPort,
  ) {}

  async execute(dto: CreateProductDto): Promise<Product> {
    const product = new Product(
      randomUUID(),
      dto.name,
      dto.description,
      dto.price,
      dto.stock,
      dto.categoryId,
      dto.imageUrl,
    );

    return this.productRepository.save(product);
  }
}

