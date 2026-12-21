import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { TokenBlacklistService } from '../token-blacklist.service';
import { hashToken } from '../utils/token-hash.util';

export interface AuthenticatedTokenPayload {
  sub: string;
  email: string;
  empCode: string | null;
  roles: string[];
  jti?: string;
  type?: string;
  iat?: number;
  iatMs?: number;
  exp?: number;
  rawToken: string;
}

/**
 * Verifies bearer access tokens, rejects refresh tokens used as access tokens,
 * and blocks tokens invalidated via logout.
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly blacklist: TokenBlacklistService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const authHeader: string | undefined = req.headers?.authorization;
    const token = authHeader?.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : null;

    if (!token) {
      throw new UnauthorizedException('Missing bearer token');
    }

    let payload: any;
    try {
      const secret = this.config.get<string>(
        'JWT_SECRET',
        'change_me_local_erp_dev_secret',
      );
      payload = await this.jwt.verifyAsync(token, { secret });
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }

    if (payload.type === 'refresh' || !payload.sub) {
      throw new UnauthorizedException('Invalid access token');
    }

    const tokenKey = payload.jti || hashToken(token);
    if (
      this.blacklist.isRevoked(
        tokenKey,
        String(payload.sub),
        payload.iat,
        payload.iatMs,
      )
    ) {
      throw new UnauthorizedException('Token has been revoked');
    }

    req.user = {
      sub: String(payload.sub),
      email: payload.email,
      empCode: payload.empCode ?? null,
      roles: Array.isArray(payload.roles) ? payload.roles : [],
      jti: payload.jti,
      type: payload.type,
      iat: payload.iat,
      iatMs: payload.iatMs,
      exp: payload.exp,
      rawToken: token,
    } satisfies AuthenticatedTokenPayload;

    return true;
  }
}
