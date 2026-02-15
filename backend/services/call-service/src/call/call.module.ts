import { Module } from '@nestjs/common';
import { CallGateway } from './call.gateway';
import { CallController } from './call.controller';

@Module({
  controllers: [CallController],
  providers: [CallGateway],
})
export class CallModule {}
