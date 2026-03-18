import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { randomUUID } from 'crypto';
import { ProductEntity, ProductDocument } from '../persistence/schemas/product.schema';

@Injectable()
export class CatalogSeed implements OnModuleInit {
  private readonly logger = new Logger(CatalogSeed.name);

  constructor(
    @InjectModel(ProductEntity.name)
    private readonly productModel: Model<ProductDocument>,
  ) {}

  async onModuleInit(): Promise<void> {
    const count = await this.productModel.countDocuments().exec();
    if (count > 0) return;

    await this.productModel.insertMany([
      {
        id: randomUUID(),
        name: 'Camiseta Univalle',
        description: 'Camiseta oficial roja, algodón, tallas S–XL.',
        price: 45000,
        stock: 25,
        categoryId: 'ropa',
        imageUrl: 'https://picsum.photos/seed/univalle-shirt/640/480',
      },
      {
        id: randomUUID(),
        name: 'Termo Univalle',
        description: 'Termo metálico 500ml, conserva frío/calor.',
        price: 38000,
        stock: 40,
        categoryId: 'accesorios',
        imageUrl: 'https://picsum.photos/seed/univalle-thermos/640/480',
      },
      {
        id: randomUUID(),
        name: 'Cuaderno institucional',
        description: 'Cuaderno pasta dura, 100 hojas, rayado.',
        price: 18000,
        stock: 60,
        categoryId: 'papeleria',
        imageUrl: 'https://picsum.photos/seed/univalle-notebook/640/480',
      },
      {
        id: randomUUID(),
        name: 'Gorra Univalle',
        description: 'Gorra bordada, ajustable, color rojo.',
        price: 32000,
        stock: 30,
        categoryId: 'ropa',
        imageUrl: 'https://picsum.photos/seed/univalle-cap/640/480',
      },
      {
        id: randomUUID(),
        name: 'Sticker pack',
        description: 'Paquete de stickers Univalle (x10).',
        price: 8000,
        stock: 100,
        categoryId: 'accesorios',
        imageUrl: 'https://picsum.photos/seed/univalle-stickers/640/480',
      },
    ]);

    this.logger.log('Seed aplicado: productos de ejemplo insertados.');
  }
}

