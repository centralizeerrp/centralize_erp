import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { LogoutDto } from './dto/logout.dto';
import { RegisterDto } from './dto/register.dto';
import { AuthenticatedTokenPayload } from './guards/jwt-auth.guard';
import { TokenBlacklistService } from './token-blacklist.service';
import { hashToken } from './utils/token-hash.util';

const DEFAULT_ACCESS_SECRET = 'change_me_local_erp_dev_secret';
const DEFAULT_ACCESS_EXPIRES_IN = '15m';
const DEFAULT_REFRESH_EXPIRES_IN = '7d';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly blacklist: TokenBlacklistService,
  ) {}

  formatUser(user: any) {
    const fullName = [
      user.firstName,
      user.middleName,
      user.lastName,
      user.suffix,
    ]
      .filter(Boolean)
      .join(' ');

    const roles = (user.roles || []).map((ur: any) => ({
      id: ur.role.id.toString(),
      systemCode: ur.role.systemCode,
      slug: ur.role.slug,
      name: ur.role.name,
    }));

    const mappings = (user.systemMappings || []).map((m: any) => ({
      systemCode: m.systemCode,
      systemName: m.system?.name ?? m.systemCode,
      baseUrl: m.system?.baseUrl ?? null,
      ssoCallbackUrl: m.system?.ssoCallbackUrl ?? null,
      externalTable: m.externalTable,
      externalUserId: m.externalUserId,
      externalRoleSnapshot: m.externalRoleSnapshot,
      isActive: m.isActive,
    }));

    const subsystems = mappings
      .filter((m: any) => m.isActive)
      .map((m: any) => ({
        systemCode: m.systemCode,
        systemName: m.systemName,
        baseUrl: m.baseUrl,
        ssoCallbackUrl: m.ssoCallbackUrl,
        externalTable: m.externalTable,
        externalUserId: m.externalUserId,
        roles: roles
          .filter((r: any) => r.systemCode === m.systemCode)
          .map((r: any) => r.slug),
      }));

    return {
      id: user.id.toString(),
      empCode: user.empCode,
      firstName: user.firstName,
      middleName: user.middleName,
      lastName: user.lastName,
      suffix: user.suffix ?? null,
      fullName,
      name: fullName,
      email: user.email,
      username: user.username,
      department: user.department,
      position: user.position,
      status: user.status,
      isActive: user.isActive,
      role: this.derivePrimaryRole(roles),
      roles,
      subsystems,
      mappings,
    };
  }

  async register(dto: RegisterDto, ip?: string, ua?: string) {
    const { firstName, lastName } = this.resolveNames(dto);
    const email = dto.email.trim().toLowerCase();
    const empCode = dto.empCode?.trim() || null;
    const requestedUsername = dto.username?.trim().toLowerCase() || null;

    const orFilters: any[] = [{ email }];
    if (empCode) orFilters.push({ empCode });
    if (requestedUsername) orFilters.push({ username: requestedUsername });

    const existing = await this.prisma.erpUser.findFirst({
      where: { OR: orFilters },
    });

    if (existing) {
      throw new ConflictException(
        'An account with this email, username, or employee code already exists',
      );
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const baseUsername = email.split('@')[0];
    const username =
      requestedUsername || `${baseUsername}_${Date.now().toString().slice(-4)}`;

    const created = await this.prisma.erpUser.create({
      data: {
        firstName,
        middleName: dto.middleName?.trim() || null,
        lastName,
        suffix: dto.suffix?.trim() || null,
        email,
        username,
        empCode,
        department: dto.department?.trim() || null,
        position: dto.position?.trim() || null,
        passwordHash,
        status: 'PENDING',
        isActive: true,
      },
    });

    await this.writeAuditLog({
      erpUserId: created.id,
      action: 'auth.register',
      entityType: 'erp_users',
      entityId: created.id.toString(),
      newValues: { email, empCode, status: 'PENDING' },
      ipAddress: ip,
      userAgent: ua,
    });

    return {
      message:
        'Registration submitted. Please wait for an ERP Admin to approve your account and assign your systems.',
      user: this.formatUser(created),
    };
  }

  async login(dto: LoginDto, ip?: string, ua?: string) {
    const cleanId = (dto.identifier || dto.email || '').trim().toLowerCase();
    if (!cleanId) {
      throw new BadRequestException('Email or username is required');
    }

    const user = await this.findActiveProfileByIdentifier(cleanId);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const normalizedHash = user.passwordHash.replace(/^\$2y\$/, '$2a$');
    const isValid = await bcrypt.compare(dto.password, normalizedHash);
    if (!isValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    this.assertAccountCanLogin(user);

    const tokens = await this.issueTokens(user);
    const refreshExpiresAt = new Date(Date.now() + tokens.refreshExpiresInMs);

    await this.prisma.$transaction([
      this.prisma.refreshToken.create({
        data: {
          erpUserId: user.id,
          tokenHash: hashToken(tokens.refreshToken),
          deviceInfo: ua?.slice(0, 255) || null,
          ipAddress: ip?.slice(0, 45) || null,
          expiresAt: refreshExpiresAt,
        },
      }),
      this.prisma.erpUser.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      }),
    ]);

    await this.writeAuditLog({
      erpUserId: user.id,
      action: 'auth.login',
      entityType: 'erp_users',
      entityId: user.id.toString(),
      ipAddress: ip,
      userAgent: ua,
    });

    return {
      accessToken: tokens.accessToken,
      token: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      expiresIn: Math.floor(tokens.accessExpiresInMs / 1000),
      user: tokens.formattedUser,
    };
  }

  async getProfile(userId: string) {
    const user = await this.findProfileById(BigInt(userId));
    if (!user || user.deletedAt) {
      throw new UnauthorizedException('User not found');
    }
    this.assertAccountCanLogin(user);

    return this.formatUser(user);
  }

  async refresh(refreshToken: string, ip?: string, ua?: string) {
    let payload: any;
    try {
      payload = await this.jwt.verifyAsync(refreshToken, {
        secret: this.getRefreshSecret(),
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    if (payload.type !== 'refresh' || !payload.sub) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const tokenHash = hashToken(refreshToken);
    const storedToken = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
    });

    if (
      !storedToken ||
      storedToken.revokedAt !== null ||
      storedToken.expiresAt <= new Date()
    ) {
      throw new UnauthorizedException('Refresh token is revoked or expired');
    }

    const user = await this.findProfileById(storedToken.erpUserId);
    if (!user || user.deletedAt || !user.isActive || user.status !== 'APPROVED') {
      await this.prisma.refreshToken.update({
        where: { id: storedToken.id },
        data: { revokedAt: new Date() },
      });
      throw new UnauthorizedException('Account is inactive or not approved');
    }

    const tokens = await this.issueTokens(user);
    const newExpiresAt = new Date(Date.now() + tokens.refreshExpiresInMs);

    await this.prisma.$transaction(async (tx) => {
      const revoked = await tx.refreshToken.updateMany({
        where: { id: storedToken.id, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      if (revoked.count === 0) {
        throw new UnauthorizedException('Refresh token has already been used');
      }
      await tx.refreshToken.create({
        data: {
          erpUserId: user.id,
          tokenHash: hashToken(tokens.refreshToken),
          deviceInfo: ua?.slice(0, 255) || null,
          ipAddress: ip?.slice(0, 45) || null,
          expiresAt: newExpiresAt,
        },
      });
    });

    await this.writeAuditLog({
      erpUserId: user.id,
      action: 'auth.refresh',
      entityType: 'refresh_tokens',
      entityId: storedToken.id.toString(),
      ipAddress: ip,
      userAgent: ua,
    });

    return {
      accessToken: tokens.accessToken,
      token: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      expiresIn: Math.floor(tokens.accessExpiresInMs / 1000),
      user: tokens.formattedUser,
    };
  }

  async logout(
    currentUser: AuthenticatedTokenPayload,
    dto: LogoutDto,
    ip?: string,
    ua?: string,
  ) {
    const tokenKey = currentUser.jti || hashToken(currentUser.rawToken);
    const expiresAtMs = currentUser.exp
      ? currentUser.exp * 1000
      : Date.now() + this.parseDurationMs(this.getAccessExpiresIn(), 900_000);

    this.blacklist.revoke(tokenKey, expiresAtMs);

    const userId = BigInt(currentUser.sub);
    const now = new Date();

    if (dto.allDevices) {
      this.blacklist.revokeAllForUser(currentUser.sub);
      await this.prisma.refreshToken.updateMany({
        where: { erpUserId: userId, revokedAt: null },
        data: { revokedAt: now },
      });
    } else if (dto.refreshToken) {
      await this.prisma.refreshToken.updateMany({
        where: {
          erpUserId: userId,
          tokenHash: hashToken(dto.refreshToken),
          revokedAt: null,
        },
        data: { revokedAt: now },
      });
    } else {
      await this.prisma.refreshToken.updateMany({
        where: { erpUserId: userId, revokedAt: null },
        data: { revokedAt: now },
      });
    }

    await this.writeAuditLog({
      erpUserId: userId,
      action: 'auth.logout',
      entityType: 'erp_users',
      entityId: currentUser.sub,
      newValues: { allDevices: Boolean(dto.allDevices) },
      ipAddress: ip,
      userAgent: ua,
    });

    return { message: 'Logged out successfully' };
  }

  private async findActiveProfileByIdentifier(identifier: string) {
    return this.prisma.erpUser.findFirst({
      where: {
        OR: [{ email: identifier }, { username: identifier }],
        deletedAt: null,
      },
      include: {
        roles: { include: { role: true } },
        systemMappings: {
          where: { isActive: true },
          include: { system: true },
        },
      },
    });
  }

  private async findProfileById(id: bigint) {
    return this.prisma.erpUser.findUnique({
      where: { id },
      include: {
        roles: { include: { role: true } },
        systemMappings: {
          where: { isActive: true },
          include: { system: true },
        },
      },
    });
  }

  private assertAccountCanLogin(user: any): void {
    if (user.status === 'PENDING') {
      throw new UnauthorizedException('Your account is pending Admin approval.');
    }
    if (!user.isActive || user.status !== 'APPROVED') {
      throw new UnauthorizedException(
        `Your account is currently ${user.status.toLowerCase()}.`,
      );
    }
  }

  private async issueTokens(user: any) {
    const formattedUser = this.formatUser(user);
    const accessExpiresIn = this.getAccessExpiresIn();
    const refreshExpiresIn = this.getRefreshExpiresIn();
    const iatMs = Date.now();

    const [accessToken, refreshToken] = await Promise.all([
      this.jwt.signAsync(
        {
          sub: formattedUser.id,
          jti: randomUUID(),
          type: 'access',
          iatMs,
          email: formattedUser.email,
          empCode: formattedUser.empCode,
          roles: formattedUser.roles.map(
            (r: any) => `${r.systemCode}:${r.slug}`,
          ),
        },
        {
          secret: this.getAccessSecret(),
          expiresIn: accessExpiresIn as any,
        },
      ),
      this.jwt.signAsync(
        {
          sub: formattedUser.id,
          jti: randomUUID(),
          type: 'refresh',
        },
        {
          secret: this.getRefreshSecret(),
          expiresIn: refreshExpiresIn as any,
        },
      ),
    ]);

    return {
      formattedUser,
      accessToken,
      refreshToken,
      accessExpiresInMs: this.parseDurationMs(accessExpiresIn, 900_000),
      refreshExpiresInMs: this.parseDurationMs(refreshExpiresIn, 7 * 86_400_000),
    };
  }

  private resolveNames(dto: RegisterDto): {
    firstName: string;
    lastName: string;
  } {
    const first = dto.firstName?.trim();
    const last = dto.lastName?.trim();
    if (first && last) {
      return { firstName: first, lastName: last };
    }

    const fullName = dto.name?.trim();
    if (fullName) {
      const parts = fullName.split(/\s+/);
      const parsedFirst = parts[0];
      const parsedLast = parts.length > 1 ? parts.slice(1).join(' ') : parts[0];
      return { firstName: parsedFirst, lastName: parsedLast };
    }

    throw new BadRequestException(
      'firstName and lastName (or name) are required',
    );
  }

  private derivePrimaryRole(
    roles: Array<{ systemCode: string; slug: string }>,
  ): 'admin' | 'hr' | 'supervisor' | 'employee' {
    const slugs = new Set(roles.map((r) => r.slug.toLowerCase()));
    if (slugs.has('super_admin') || slugs.has('admin')) return 'admin';
    if (slugs.has('hr')) return 'hr';
    if (slugs.has('supervisor')) return 'supervisor';
    return 'employee';
  }

  private getAccessSecret(): string {
    return this.config.get<string>('JWT_SECRET', DEFAULT_ACCESS_SECRET);
  }

  private getRefreshSecret(): string {
    const accessSecret = this.getAccessSecret();
    return this.config.get<string>(
      'JWT_REFRESH_SECRET',
      `${accessSecret}_refresh`,
    );
  }

  private getAccessExpiresIn(): string {
    return this.config.get<string>(
      'JWT_EXPIRES_IN',
      DEFAULT_ACCESS_EXPIRES_IN,
    );
  }

  private getRefreshExpiresIn(): string {
    return this.config.get<string>(
      'JWT_REFRESH_EXPIRES_IN',
      DEFAULT_REFRESH_EXPIRES_IN,
    );
  }

  private parseDurationMs(value: string, fallbackMs: number): number {
    const match = String(value)
      .trim()
      .match(/^(\d+)\s*(ms|s|m|h|d)?$/i);
    if (!match) return fallbackMs;

    const amount = Number(match[1]);
    const unit = (match[2] || 's').toLowerCase();
    const multipliers: Record<string, number> = {
      ms: 1,
      s: 1000,
      m: 60_000,
      h: 3_600_000,
      d: 86_400_000,
    };
    return amount * (multipliers[unit] || 1000);
  }

  private async writeAuditLog(entry: {
    erpUserId?: bigint;
    action: string;
    entityType: string;
    entityId: string;
    newValues?: Record<string, any>;
    ipAddress?: string;
    userAgent?: string;
  }): Promise<void> {
    try {
      await this.prisma.erpAuditLog.create({
        data: {
          erpUserId: entry.erpUserId ?? null,
          systemCode: 'erp',
          action: entry.action,
          entityType: entry.entityType,
          entityId: entry.entityId,
          newValues: entry.newValues,
          ipAddress: entry.ipAddress?.slice(0, 45) || null,
          userAgent: entry.userAgent || null,
        },
      });
    } catch (error) {
      this.logger.warn(
        `Skipping audit log (${entry.action}): ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }
}
