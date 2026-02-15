import { All, Controller, Req, Res } from '@nestjs/common';
import { Request, Response } from 'express';
import { ProxyService } from './proxy.service';

@Controller()
export class ProxyController {
  constructor(private readonly proxy: ProxyService) {}

  @All('auth/*')
  auth(@Req() req: Request, @Res() res: Response) {
    return this.proxy.forward(req, res, 'auth');
  }

  @All('users/*')
  users(@Req() req: Request, @Res() res: Response) {
    return this.proxy.forward(req, res, 'users');
  }

  @All('users')
  usersRoot(@Req() req: Request, @Res() res: Response) {
    return this.proxy.forward(req, res, 'users');
  }

  @All('messages/*')
  messages(@Req() req: Request, @Res() res: Response) {
    return this.proxy.forward(req, res, 'messages');
  }

  @All('messages')
  messagesRoot(@Req() req: Request, @Res() res: Response) {
    return this.proxy.forward(req, res, 'messages');
  }
}
