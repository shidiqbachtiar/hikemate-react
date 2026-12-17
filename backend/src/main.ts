
import { NestFactory } from '@nestjs/core';
import { ValidationPipe, type INestApplication } from '@nestjs/common';
import helmet from 'helmet';
import { AppModule } from './app.module.js';

export function configureApp(app: INestApplication) {
  const production = process.env.NODE_ENV === 'production';
  const frontendUrl = process.env.FRONTEND_URL?.trim();
  const origins = production ? [] : ['http://localhost:5173', 'http://127.0.0.1:5173'];

  if (production || frontendUrl) {
    const origin = URL.parse(frontendUrl ?? '');
    if (!origin || !/^https?:\/\/[^/?#]+\/?$/i.test(frontendUrl ?? '') ||
      origin.username || origin.password || origin.hostname.includes('*') || origin.pathname !== '/' ||
      (production && origin.protocol !== 'https:')) {
      throw new Error('FRONTEND_URL harus berupa satu origin HTTP(S), dengan HTTPS wajib di production.');
    }
    origins.push(origin.origin);
  }

  app.use(helmet());
  app.enableCors({
    origin: origins,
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
  const portValue = process.env.PORT?.trim() || (process.env.NODE_ENV === 'production' ? '' : '3000');
  const port = Number(portValue);
  if (!/^\d+$/.test(portValue) || port < 1 || port > 65535) {
    throw new Error('PORT harus berupa bilangan bulat antara 1 dan 65535.');
  }
  configureApp(app);
  await app.listen(port, '0.0.0.0');
}

if (import.meta.main) await bootstrap();
