
import { NestFactory } from '@nestjs/core';
import { ValidationPipe, type INestApplication } from '@nestjs/common';
import helmet from 'helmet';
import { AppModule } from './app.module.js';

export function configureApp(app: INestApplication) {
  app.use(helmet());
  app.enableCors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { abortOnError: false });
  configureApp(app);
  await app.listen(3000);
}

if (import.meta.main) await bootstrap();
