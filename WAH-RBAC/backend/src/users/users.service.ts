import { Injectable, NotFoundException } from '@nestjs/common';
import { UserStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AuthService } from '../auth/auth.service';

const SYSTEM_TABLE_MAP: Record<string, string> = {
  payroll: 'employees',
  inventory: 'users',
  ems: 'users',
  eval: 'firestore:employees',
  masterform: 'users',
};

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly authService: AuthService,
  ) {}

  async listAllWithMetadata() {
    const [users, roles, systems] = await Promise.all([
      this.prisma.erpUser.findMany({
        where: { deletedAt: null },
        include: {
          roles: { include: { role: true } },
          systemMappings: true,
        },
        orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
      }),
      this.prisma.role.findMany({ orderBy: [{ systemCode: 'asc' }, { id: 'asc' }] }),
      this.prisma.erpSystem.findMany({
        where: { isActive: true, code: { not: 'erp' } },
        orderBy: { code: 'asc' },
      }),
    ]);

    return {
      users: users.map((u) => this.authService.formatUser(u)),
      roles: roles.map((r) => ({
        id: r.id.toString(),
        systemCode: r.systemCode,
        slug: r.slug,
        name: r.name,
        description: r.description,
      })),
      systems: systems.map((s) => ({
        code: s.code,
        name: s.name,
      })),
    };
  }

  async updateStatus(actorId: string, targetId: string, status: UserStatus) {
    const targetBigId = BigInt(targetId);
    const existing = await this.prisma.erpUser.findUnique({
      where: { id: targetBigId },
    });
    if (!existing) throw new NotFoundException('User not found');

    const updated = await this.prisma.erpUser.update({
      where: { id: targetBigId },
      data: {
        status,
        isActive: status === 'APPROVED',
      },
      include: {
        roles: { include: { role: true } },
        systemMappings: true,
      },
    });

    await this.prisma.erpAuditLog.create({
      data: {
        erpUserId: BigInt(actorId),
        systemCode: 'erp',
        action: 'user.status_updated',
        entityType: 'erp_users',
        entityId: targetId,
        oldValues: { status: existing.status },
        newValues: { status },
      },
    });

    return { user: this.authService.formatUser(updated) };
  }

  async updateAccess(
    actorId: string,
    targetId: string,
    roleIds: string[],
    enabledSystems: string[],
  ) {
    const targetBigId = BigInt(targetId);
    const actorBigId = BigInt(actorId);

    const user = await this.prisma.erpUser.findUnique({
      where: { id: targetBigId },
      include: { systemMappings: true },
    });
    if (!user) throw new NotFoundException('User not found');

    const uniqueRoleIds = Array.from(new Set(roleIds)).map((id) => BigInt(id));
    const enabledSet = new Set(enabledSystems);

    await this.prisma.$transaction(async (tx) => {
      // 1. Replace user_roles
      await tx.userRole.deleteMany({ where: { erpUserId: targetBigId } });
      if (uniqueRoleIds.length > 0) {
        await tx.userRole.createMany({
          data: uniqueRoleIds.map((roleId) => ({
            erpUserId: targetBigId,
            roleId,
            assignedBy: actorBigId,
          })),
        });
      }

      // 2. Sync per-system access via user_system_mappings
      const allSystems = Object.keys(SYSTEM_TABLE_MAP);
      for (const sysCode of allSystems) {
        const extTable = SYSTEM_TABLE_MAP[sysCode];
        const existingMapping = user.systemMappings.find(
          (m) => m.systemCode === sysCode && m.externalTable === extTable,
        );

        if (enabledSet.has(sysCode)) {
          if (existingMapping) {
            await tx.userSystemMapping.update({
              where: { id: existingMapping.id },
              data: { isActive: true, lastSyncedAt: new Date() },
            });
          } else {
            const provisionedId =
              sysCode === 'payroll'
                ? user.empCode || `EMP-${String(user.id).padStart(3, '0')}`
                : `ERP-${user.id.toString()}`;

            await tx.userSystemMapping.create({
              data: {
                erpUserId: targetBigId,
                systemCode: sysCode,
                externalTable: extTable,
                externalUserId: provisionedId,
                externalEmail: user.email,
                externalRoleSnapshot: 'Provisioned via ERP',
                isActive: true,
                lastSyncedAt: new Date(),
              },
            });
          }
        } else if (existingMapping && existingMapping.isActive) {
          await tx.userSystemMapping.update({
            where: { id: existingMapping.id },
            data: { isActive: false },
          });
        }
      }

      await tx.erpAuditLog.create({
        data: {
          erpUserId: actorBigId,
          systemCode: 'erp',
          action: 'rbac.access_updated',
          entityType: 'erp_users',
          entityId: targetId,
          newValues: { roleIds, enabledSystems },
        },
      });
    });

    const refreshed = await this.prisma.erpUser.findUnique({
      where: { id: targetBigId },
      include: {
        roles: { include: { role: true } },
        systemMappings: true,
      },
    });

    return { user: this.authService.formatUser(refreshed) };
  }
}
