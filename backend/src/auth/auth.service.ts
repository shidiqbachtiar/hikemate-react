import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service.js';
import type { LoginDto } from './dto/login.dto.js';
import type { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
  ) {}

  async register({ name, email, password }: RegisterDto) {
    const hash = await bcrypt.hash(password, 10);
    return this.users.create({ name, email, password: hash });
  }

  async login({ email, password }: LoginDto) {
    const user = await this.users.findCredentials(email);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new UnauthorizedException('Email atau password salah.');
    }
    return { accessToken: await this.jwt.signAsync({ sub: user.id }) };
  }
}
