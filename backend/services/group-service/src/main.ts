import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({ origin: true, credentials: true });
  const port = process.env.PORT || 3008;
  await app.listen(port);
  console.log(`Group service running on http://localhost:${port}`);
}
bootstrap();
