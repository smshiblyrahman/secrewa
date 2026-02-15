import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MongooseModule } from '@nestjs/mongoose';
import { MessageModule } from './message/message.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432', 10),
      username: process.env.DB_USERNAME || 'securewa',
      password: process.env.DB_PASSWORD || 'securewa_dev_pass',
      database: process.env.DB_DATABASE || 'securewa_db',
      autoLoadEntities: true,
      synchronize: process.env.NODE_ENV !== 'production',
    }),
    MongooseModule.forRoot(
      process.env.MONGO_URI ||
        'mongodb://securewa:securewa_dev_pass@localhost:27017/securewa_messages?authSource=admin',
    ),
    MessageModule,
  ],
})
export class AppModule {}
