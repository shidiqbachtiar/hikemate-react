import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UsersService } from '../../users/users.service.js';
import { getJwtSecret } from '../jwt.config.js';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly users: UsersService, config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: getJwtSecret(config),
      algorithms: ['HS256'],
      ignoreExpiration: false,
    });
  }

  async validate({ sub }: { sub: number }) {
    if (!Number.isSafeInteger(sub) || sub < 1 || sub > 2147483647) {
      throw new UnauthorizedException();
    }
    const user = await this.users.findProfile(sub);
    if (!user) throw new UnauthorizedException();
    return user;
  }
}
