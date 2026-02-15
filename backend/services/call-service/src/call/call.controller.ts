import { Controller, Get } from '@nestjs/common';

@Controller('call')
export class CallController {
  @Get('config')
  getConfig() {
    return {
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        {
          urls: process.env.TURN_URL || 'turn:localhost:3478',
          username: process.env.TURN_USER || 'securewa',
          credential: process.env.TURN_PASS || 'securewa_turn_pass',
        },
      ],
    };
  }
}
