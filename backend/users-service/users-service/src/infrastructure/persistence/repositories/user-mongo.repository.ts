import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UserRepositoryPort } from '../../../domain/ports/user-repository.port';
import { User } from '../../../domain/entities/user.entity';
import { UserDocument, UserEntity } from '../schemas/user.schema';

@Injectable()
export class UserMongoRepository implements UserRepositoryPort {
  constructor(
    @InjectModel(UserEntity.name)
    private readonly userModel: Model<UserDocument>,
  ) {}

  async findByEmail(email: string): Promise<User | null> {
    const doc = await this.userModel.findOne({ email }).exec();
    if (!doc) return null;
    return new User(
      doc.id,
      doc.email,
      doc.name,
      doc.role as any,
      doc.passwordHash,
    );
  }

  async save(user: User): Promise<User> {
    await this.userModel.updateOne(
      { id: user.id },
      {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        passwordHash: user.passwordHash,
      },
      { upsert: true },
    );
    return user;
  }
}

