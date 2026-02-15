import { Injectable } from '@nestjs/common';
import axios from 'axios';

const AUTH_URL = process.env.AUTH_SERVICE_URL || 'http://localhost:3001';
const USER_URL = process.env.USER_SERVICE_URL || 'http://localhost:3002';
const MESSAGE_URL = process.env.MESSAGE_SERVICE_URL || 'http://localhost:3003';

@Injectable()
export class ProxyService {
  private targets: Record<string, string> = {
    auth: AUTH_URL,
    users: USER_URL,
    messages: MESSAGE_URL,
  };

  async forward(
    req: import('express').Request,
    res: import('express').Response,
    service: string,
  ): Promise<void> {
    const base = this.targets[service];
    const url = `${base}${req.path}`;
    const query = new URLSearchParams(req.query as Record<string, string>).toString();
    const fullUrl = query ? `${url}?${query}` : url;
    try {
      const response = await axios({
        method: req.method,
        url: fullUrl,
        headers: { ...req.headers, host: undefined },
        data: req.body,
        validateStatus: () => true,
      });
      res.status(response.status).set(response.headers).send(response.data);
    } catch (err) {
      res.status(502).json({ error: 'Bad Gateway', message: (err as Error).message });
    }
  }
}
