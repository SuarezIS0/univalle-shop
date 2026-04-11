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

  async findById(orderId: string): Promise<Order | null> {
    const doc = await this.orderModel.findOne({ id: orderId }).exec();
    return doc ? this.toDomain(doc) : null;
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
        ...(order.paymentId != null && order.paymentId !== ''
          ? { paymentId: order.paymentId }
          : {}),
      },
      { upsert: true },
    );
    return order;
  }

  async updateStatus(
    orderId: string,
    status: Order['status'],
  ): Promise<Order | null> {
    const doc = await this.orderModel.findOne({ id: orderId }).exec();
    if (!doc) return null;
    doc.status = status;
    await doc.save();
    return this.toDomain(doc);
  }

  async deleteById(orderId: string): Promise<void> {
    await this.orderModel.deleteOne({ id: orderId }).exec();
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
      doc.paymentId ?? null,
    );
  }
}

