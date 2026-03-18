import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { OrderRepositoryPort } from '../../../domain/ports/order-repository.port';
import { Order, OrderItem } from '../../../domain/entities/order.entity';
import { OrderDocument, OrderEntity } from '../schemas/order.schema';

@Injectable()
export class OrderMongoRepository implements OrderRepositoryPort {
  constructor(
    @InjectModel(OrderEntity.name)
    private readonly orderModel: Model<OrderDocument>,
  ) {}

  async findByUserId(userId: string): Promise<Order[]> {
    const docs = await this.orderModel.find({ userId }).exec();
    return docs.map((d) => this.toDomain(d));
  }

  async save(order: Order): Promise<Order> {
    await this.orderModel.updateOne(
      { id: order.id },
      {
        id: order.id,
        userId: order.userId,
        items: order.items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
          price: i.price,
        })),
        total: order.total,
        status: order.status,
        createdAt: order.createdAt,
      },
      { upsert: true },
    );
    return order;
  }

  private toDomain(doc: OrderDocument): Order {
    const items = doc.items.map(
      (i) => new OrderItem(i.productId, i.quantity, i.price),
    );
    return new Order(
      doc.id,
      doc.userId,
      items,
      doc.total,
      doc.status as any,
      doc.createdAt,
    );
  }
}

