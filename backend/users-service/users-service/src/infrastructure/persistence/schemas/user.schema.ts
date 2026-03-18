import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = UserEntity & Document;

@Schema({ collection: 'users' })
export class UserEntity {
  @Prop({ required: true, unique: true })
  email!: string;

  @Prop({ required: true })
  name!: string;

  @Prop({ required: true, enum: ['STUDENT', 'TEACHER', 'ADMIN'] })
  role!: string;

  @Prop({ required: true })
  passwordHash!: string;

  @Prop({ required: true })
  id!: string;
}

export const UserSchema = SchemaFactory.createForClass(UserEntity);

