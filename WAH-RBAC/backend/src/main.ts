import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api/v1', {
    exclude: [
      'api/auth/login',
      'api/auth/register',
      'api/auth/me',
      'api/auth/refresh',
      'api/auth/logout',
    ],
  });
  app.enableCors({
    origin: (process.env.CORS_ORIGINS || 'http://localhost:5173').split(','),
    credentials: true,
  });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  const port = Number(process.env.PORT || 4000);
  await app.listen(port);
  console.log(`WAH ERP Core API running on http://localhost:${port}/api/v1`);
}

bootstrap();
