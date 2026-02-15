import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true, collection: 'messages' })
export class MessageDocument extends Document {
  @Prop({ required: true, unique: true })
  messageId: string;

  @Prop({ required: true })
  chatId: string;

  @Prop({ required: true })
  senderId: string;

  @Prop({ default: 'text' })
  messageType: string;

  @Prop({ required: true })
  encryptedContent: string;

  @Prop({ default: 'sent' })
  status: string;

  @Prop({ default: () => new Date() })
  sentAt: Date;

  @Prop()
  deliveredAt?: Date;

  @Prop()
  readAt?: Date;

  @Prop({ type: Object })
  encryptionMetadata?: { algorithm?: string; iv?: string; keyVersion?: number };

  @Prop()
  replyToMessageId?: string;

  @Prop()
  tempId?: string;

  @Prop()
  senderName?: string;
}

export const MessageSchema = SchemaFactory.createForClass(MessageDocument);
MessageSchema.index({ chatId: 1, sentAt: -1 });
MessageSchema.index({ messageId: 1 }, { unique: true });
MessageSchema.index({ senderId: 1 });
