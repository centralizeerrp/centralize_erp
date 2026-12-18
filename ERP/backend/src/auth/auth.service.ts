import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  formatUser(user: any) {
    return {
      id: user.id.toString(),
      empCode: user.empCode,
      firstName: user.firstName,
      middleName: user.middleName,
      lastName: user.lastName,
      fullName: [user.firstName, user.middleName, user.lastName]
        .filter(Boolean)
        .join(' '),
      email: user.email,
      username: user.username,
      department: user.department,
      position: user.position,
      status: user.status,
      isActive: user.isActive,
      roles: (user.roles || []).map((ur: any) => ({
        id: ur.role.id.toString(),
        systemCode: ur.role.systemCode,
        slug: ur.role.slug,
        name: ur.role.name,
      })),
      mappings: (user.systemMappings || []).map((m: any) => ({
        systemCode: m.systemCode,
        externalTable: m.externalTable,
        externalUserId: m.externalUserId,
        externalRoleSnapshot: m.externalRoleSnapshot,
        isActive: m.isActive,
      })),
    };
  }

  async register(dto: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    department?: string;
    position?: string;
    empCode?: string;
  }) {
    const email = dto.email.trim().toLowerCase();
    const existing = await this.prisma.erpUser.findFirst({
      where: {
        OR: [
          { email },
          ...(dto.empCode ? [{ empCode: dto.empCode.trim() }] : []),
        ],
      },
    });

    if (existing) {
      throw new ConflictException(
        'An account with this email or employee code already exists',
      );
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const username = email.split('@')[0];

    const created = await this.prisma.erpUser.create({
      data: {
        firstName: dto.firstName.trim(),
        lastName: dto.lastName.trim(),
        email,
        username: `${username}_${Date.now().toString().slice(-4)}`,
        empCode: dto.empCode?.trim() || null,
        department: dto.department?.trim() || null,
        position: dto.position?.trim() || null,
        passwordHash,
        status: 'PENDING',
        isActive: true,
      },
    });

    await this.prisma.erpAuditLog.create({
      data: {
        erpUserId: created.id,
        systemCode: 'erp',
        action: 'auth.register',
        entityType: 'erp_users',
        entityId: created.id.toString(),
        newValues: { email, status: 'PENDING' },
      },
    });

    return {
      message: 'Registration submitted. Please wait for an ERP Admin to approve your account and assign your systems.',
      user: this.formatUser(created),
    };
  }

  async login(identifier: string, password: string, ip?: string, ua?: string) {
    const cleanId = identifier.trim().toLowerCase();

    const user = await this.prisma.erpUser.findFirst({
      where: {
        OR: [{ email: cleanId }, { username: cleanId }],
        deletedAt: null,
      },
      include: {
        roles: { include: { role: true } },
        systemMappings: { where: { isActive: true } },
      },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const normalizedHash = user.passwordHash.replace(/^\$2y\$/, '$2a$');
    const isValid = await bcrypt.compare(password, normalizedHash);
    if (!isValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (user.status === 'PENDING') {
      throw new UnauthorizedException(
        'Your account is pending Admin approval.',
      );
    }

    if (!user.isActive || user.status !== 'APPROVED') {
      throw new UnauthorizedException(
        `Your account is currently ${user.status.toLowerCase()}.`,
      );
    }

    await this.prisma.erpUser.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    await this.prisma.erpAuditLog.create({
      data: {
        erpUserId: user.id,
        systemCode: 'erp',
        action: 'auth.login',
        entityType: 'erp_users',
        entityId: user.id.toString(),
        ipAddress: ip || null,
        userAgent: ua || null,
      },
    });

    const formatted = this.formatUser(user);
    const accessToken = await this.jwt.signAsync({
      sub: formatted.id,
      email: formatted.email,
      empCode: formatted.empCode,
      roles: formatted.roles.map((r: any) => `${r.systemCode}:${r.slug}`),
    });

    return {
      accessToken,
      user: formatted,
    };
  }

  async getProfile(userId: string) {
    const user = await this.prisma.erpUser.findUnique({
      where: { id: BigInt(userId) },
      include: {
        roles: { include: { role: true } },
        systemMappings: { where: { isActive: true } },
      },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return this.formatUser(user);
  }
}
