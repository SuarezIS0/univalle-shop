import { Inject, Injectable } from '@nestjs/common';
import type { ProductRepositoryPort } from '../../../domain/ports/product-repository.port';
import { Product } from '../../../domain/entities/product.entity';

@Injectable()
export class ListProductsUseCase {
  constructor(
    @Inject('ProductRepositoryPort')
    private readonly productRepository: ProductRepositoryPort,
  ) {}

  async execute(): Promise<Product[]> {
    return this.productRepository.findAll();
  }
}

