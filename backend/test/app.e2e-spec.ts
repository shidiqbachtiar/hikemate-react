import { randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import bcrypt from 'bcrypt';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/main.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

describe('Auth and Mountains (PostgreSQL e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const frontendOrigin = 'https://hikemate.example.com';
  const marker = randomUUID();
  const account = {
    name: 'Pengguna E2E',
    email: `test-${marker}@example.com`,
    password: 'HikeMate-test-password',
  };
  const loginAccount = { ...account, email: `login-${marker}@example.com` };
  const mountain = {
    name: `Gunung E2E ${marker}`,
    location: 'Jawa Barat',
    elevation: 2000,
    difficulty: 'Menengah',
    description: 'Dibuat untuk pengujian CRUD.',
  };

  beforeEach(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication();
    prisma = app.get(PrismaService);
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('FRONTEND_URL', frontendOrigin);
    try {
      configureApp(app);
    } finally {
      vi.unstubAllEnvs();
    }
    await app.init();
  });

  afterEach(async () => {
    if (!app) return;
    try {
      await prisma.mountain.deleteMany({ where: { name: mountain.name } });
      await prisma.user.deleteMany({ where: { email: { in: [account.email, loginAccount.email] } } });
    } finally {
      await app.close();
    }
  });

  it('validates registration, stores only a bcrypt hash, and rejects duplicate email', async () => {
    const api = request(app.getHttpServer());

    await api.post('/auth/register').send({ ...account, name: '  ', email: 'invalid' }).expect(400);
    await api.post('/auth/register').send({ ...account, password: 'é'.repeat(37) }).expect(400);
    await api.post('/auth/register').send({ ...account, password: 'short' }).expect(400);
    await api.post('/auth/register').send({ ...account, role: 'admin' }).expect(400);

    const response = await api.post('/auth/register').send(account).expect(201);
    expect(response.body).toMatchObject({ name: account.name, email: account.email });
    expect(response.body).not.toHaveProperty('password');
    expect(response.body).not.toHaveProperty('passwordHash');

    const saved = await prisma.user.findUniqueOrThrow({ where: { email: account.email } });
    expect(saved.password).not.toBe(account.password);
    expect(bcrypt.getRounds(saved.password)).toBe(10);
    expect(await bcrypt.compare(account.password, saved.password)).toBe(true);

    await api.post('/auth/register').send({ ...account, email: account.email.toUpperCase() }).expect(409);
  });

  it('rate-limits public registration', async () => {
    const api = request(app.getHttpServer());
    for (let attempt = 0; attempt < 8; attempt++) {
      await api.post('/auth/register').send({}).expect(400);
    }
    await api.post('/auth/register').send(account).expect(429);
    expect(await prisma.user.findUnique({ where: { email: account.email } })).toBeNull();
  });

  it('allows only the configured production origin and handles Authorization preflight', async () => {
    const api = request(app.getHttpServer());
    await api.get('/mountains').set('Origin', frontendOrigin).expect(200)
      .expect('Access-Control-Allow-Origin', frontendOrigin)
      .expect('Vary', /Origin/i);

    for (const blockedOrigin of ['https://other.example.com', 'http://localhost:5173']) {
      const response = await api.get('/mountains').set('Origin', blockedOrigin).expect(200);
      expect(response.headers).not.toHaveProperty('access-control-allow-origin');
    }

    await api.options('/auth/profile')
      .set('Origin', frontendOrigin)
      .set('Access-Control-Request-Method', 'GET')
      .set('Access-Control-Request-Headers', 'authorization')
      .expect(204)
      .expect('Access-Control-Allow-Origin', frontendOrigin)
      .expect('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE')
      .expect('Access-Control-Allow-Headers', 'Content-Type,Authorization');
  });

  it('issues access tokens, enforces authorization, preserves CRUD and rate-limits login', async () => {
    const api = request(app.getHttpServer());
    await api.post('/auth/register').send(loginAccount).expect(201);
    const credentials = { email: loginAccount.email, password: loginAccount.password };
    const wrongPassword = await api.post('/auth/login').send({ ...credentials, password: 'wrong-password' }).expect(401);
    const unknownEmail = await api.post('/auth/login').send({ ...credentials, email: `absent-${marker}@example.com` }).expect(401);
    expect(unknownEmail.body).toEqual(wrongPassword.body);

    const login = await api.post('/auth/login').send(credentials).expect(200)
      .expect('Cache-Control', 'no-store');
    const { accessToken } = login.body as { accessToken: string };
    expect(accessToken.split('.')).toHaveLength(3);
    expect(Object.keys(login.body as object)).toEqual(['accessToken']);

    const bearer = `Bearer ${accessToken}`;
    const stored = await prisma.user.findUniqueOrThrow({ where: { email: loginAccount.email } });
    const jwt = app.get(JwtService);
    const claims = jwt.verify<{ sub: number; iat: number; exp: number }>(accessToken);
    expect(claims.sub).toBe(stored.id);
    expect(claims.exp - claims.iat).toBe(Number(app.get(ConfigService).getOrThrow('JWT_EXPIRES_IN')));
    const expired = jwt.sign({ sub: stored.id }, { expiresIn: -1 });
    const profile = await api.get('/auth/profile').set('Origin', frontendOrigin)
      .set('Authorization', bearer).expect(200).expect('Access-Control-Allow-Origin', frontendOrigin);
    expect(profile.body).toMatchObject({ id: stored.id, email: loginAccount.email });
    expect(profile.body).not.toHaveProperty('password');
    expect(profile.body).not.toHaveProperty('passwordHash');

    await api.get('/auth/profile').expect(401);
    await api.get('/auth/profile').set('Authorization', 'Bearer invalid').expect(401);
    await api.get('/auth/profile').set('Authorization', `Bearer ${expired}`).expect(401);
    await api.get('/mountains').expect(200)
      .expect('X-Content-Type-Options', 'nosniff')
      .expect('X-Frame-Options', 'SAMEORIGIN')
      .expect('Content-Security-Policy', /default-src/);
    await api.post('/mountains').send(mountain).expect(401);
    await api.post('/mountains').set('Authorization', 'Bearer invalid').send(mountain).expect(401);
    await api.post('/mountains').set('Authorization', `Bearer ${expired}`).send(mountain).expect(401);
    await api.post('/mountains').set('Authorization', bearer).send({ ...mountain, elevation: 0 }).expect(400);
    await api.post('/mountains').set('Authorization', bearer).send({ ...mountain, elevation: 12.5 }).expect(400);

    const created = await api.post('/mountains').set('Authorization', bearer).send(mountain).expect(201);
    const { data } = created.body as { data: { id: number } };
    const path = `/mountains/${data.id}`;
    const detail = await api.get(path).expect(200);
    expect(detail.body).toMatchObject(mountain);
    const filtered = await api.get('/mountains/filter').query({ difficulty: 'menengah' }).expect(200);
    expect(filtered.body).toEqual(expect.arrayContaining([expect.objectContaining({ id: data.id })]));

    await api.patch(path).send({ elevation: 2200 }).expect(401);
    await api.delete(path).expect(401);
    await api.patch(path).set('Authorization', bearer).send({ name: null }).expect(400);
    await api.patch(path).set('Authorization', bearer).send({ elevation: 2200 }).expect(200);
    expect((await api.get(path).expect(200)).body).toMatchObject({ elevation: 2200 });
    await api.delete(path).set('Authorization', bearer).expect(200);
    await api.get(path).expect(404);

    for (let attempt = 0; attempt < 2; attempt++) {
      await api.post('/auth/login').send({ ...credentials, password: 'wrong-password' }).expect(401);
    }
    await api.post('/auth/login').send(credentials).expect(429);
    await api.get('/mountains').expect(200);
  });
});
