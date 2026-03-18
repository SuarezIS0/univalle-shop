import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ProductRepositoryPort } from '../../../domain/ports/product-repository.port';
import { Product } from '../../../domain/entities/product.entity';
import { ProductDocument, ProductEntity } from '../schemas/product.schema';

@Injectable()
export class ProductMongoRepository implements ProductRepositoryPort {
  constructor(
    @InjectModel(ProductEntity.name)
    private readonly productModel: Model<ProductDocument>,
  ) {}

  async findById(id: string): Promise<Product | null> {
    const doc = await this.productModel.findOne({ id }).exec();
    if (!doc) return null;
    return this.toDomain(doc);
  }

  async findAll(): Promise<Product[]> {
    const docs = await this.productModel.find().exec();
    return docs.map((d) => this.toDomain(d));
  }

  async save(product: Product): Promise<Product> {
    await this.productModel.updateOne(
      { id: product.id },
      {
        id: product.id,
        name: product.name,
        description: product.description,
        price: product.price,
        stock: product.stock,
        categoryId: product.categoryId,
        imageUrl: product.imageUrl,
      },
      { upsert: true },
    );
    return product;
  }

  async delete(id: string): Promise<void> {
    await this.productModel.deleteOne({ id }).exec();
  }

  private toDomain(doc: ProductDocument): Product {
    return new Product(
      doc.id,
      doc.name,
      doc.description,
      doc.price,
      doc.stock,
      doc.categoryId,
      doc.imageUrl,
    );
  }
}

