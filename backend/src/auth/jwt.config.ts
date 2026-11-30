import type { ConfigService } from '@nestjs/config';

export function getJwtSecret(config: ConfigService): string {
  const secret = config.get<string>('JWT_SECRET');
  if (!secret?.trim()) {
    throw new Error('JWT_SECRET wajib diisi.');
  }
  return secret;
}

export function getJwtExpiry(config: ConfigService): number {
  const duration = config.get<string>('JWT_EXPIRES_IN');
  const expiry = duration && /^\d+$/.test(duration) ? Number(duration) : NaN;
  if (!Number.isSafeInteger(expiry) || expiry <= 0) {
    throw new Error('JWT_EXPIRES_IN harus berupa jumlah detik yang positif.');
  }

  return expiry;
}
