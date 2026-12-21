import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  InvItem,
  InvItemStatus,
  InvRequestStatus,
  Prisma,
} from '@prisma/inventory-client';
import { randomBytes } from 'crypto';
import { PrismaService } from '../../prisma/prisma.service';
import { InventoryPrismaService } from './inventory-prisma.service';
import {
  AssignItemDto,
  BorrowItemDto,
  BulkStatusUpdateDto,
  CreateBulkRequestDto,
  CreateItemDto,
  RestockItemDto,
  ReturnBorrowedDto,
  UpdateItemDto,
} from './dto/inventory.dto';

function serializeItem(item: InvItem) {
  return {
    id: Number(item.id),
    itemCode: item.itemCode,
    name: item.name,
    brand: item.brand,
    description: item.description,
    quantity: item.quantity,
    totalReturned: Number(item.totalReturned),
    unit: item.unit,
    category: item.category,
    consumable: item.consumable,
    status: item.status,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
}

@Injectable()
export class InventoryService {
  constructor(
    private readonly invPrisma: InventoryPrismaService,
    private readonly corePrisma: PrismaService,
  ) {}

  private async generateNextItemCode(
    tx: Prisma.TransactionClient,
  ): Promise<string> {
    const latest = await tx.invItem.findFirst({
      orderBy: { id: 'desc' },
      select: { id: true },
    });
    const nextNum = latest ? Number(latest.id) + 1 : 1;
    return `ITM${String(nextNum).padStart(5, '0')}`;
  }

  async getDashboard() {
    const [items, pendingRequests] = await Promise.all([
      this.invPrisma.invItem.findMany({ orderBy: { id: 'desc' } }),
      this.invPrisma.invItemRequest.count({
        where: { status: InvRequestStatus.PENDING },
      }),
    ]);

    const totalItems = items.length;
    const totalQuantity = items.reduce((sum, i) => sum + i.quantity, 0);
    const lowStockItems = items.filter(
      (i) =>
        i.consumable === 1 &&
        i.quantity <= 5 &&
        i.quantity > 0 &&
        i.category !== 'WAH Products',
    );
    const outOfStockCount = items.filter(
      (i) => i.quantity === 0 || i.status === InvItemStatus.OUT_OF_STOCK,
    ).length;

    const categoryMap = new Map<string, { count: number; quantity: number }>();
    for (const item of items) {
      const entry = categoryMap.get(item.category) ?? { count: 0, quantity: 0 };
      entry.count += 1;
      entry.quantity += item.quantity;
      categoryMap.set(item.category, entry);
    }

    return {
      kpis: {
        totalItems,
        totalQuantity,
        lowStockCount: lowStockItems.length,
        outOfStockCount,
        pendingRequests,
      },
      lowStockItems: lowStockItems.map(serializeItem),
      categories: Array.from(categoryMap.entries()).map(([category, stats]) => ({
        category,
        ...stats,
      })),
    };
  }

  async listItems(params: {
    search?: string;
    category?: string;
    status?: InvItemStatus;
    consumable?: number;
  }) {
    const where: Prisma.InvItemWhereInput = {};
    if (params.category) where.category = params.category;
    if (params.status) where.status = params.status;
    if (params.consumable !== undefined && !Number.isNaN(params.consumable)) {
      where.consumable = params.consumable;
    }
    if (params.search) {
      where.OR = [
        { name: { contains: params.search } },
        { itemCode: { contains: params.search } },
        { brand: { contains: params.search } },
        { category: { contains: params.search } },
      ];
    }

    const items = await this.invPrisma.invItem.findMany({
      where,
      orderBy: { id: 'desc' },
    });
    return items.map(serializeItem);
  }

  async getItem(id: number) {
    const item = await this.invPrisma.invItem.findUnique({
      where: { id: BigInt(id) },
    });
    if (!item) throw new NotFoundException(`Item #${id} not found`);
    return serializeItem(item);
  }

  async createItem(dto: CreateItemDto) {
    const created = await this.invPrisma.$transaction(async (tx) => {
      const itemCode = await this.generateNextItemCode(tx);
      const defaultStatus =
        dto.status ??
        (dto.quantity === 0
          ? InvItemStatus.OUT_OF_STOCK
          : dto.consumable === 1
            ? InvItemStatus.IN_STOCK
            : InvItemStatus.WORKING);

      return tx.invItem.create({
        data: {
          itemCode,
          name: dto.name,
          brand: dto.brand,
          description: dto.description,
          quantity: dto.quantity,
          unit: dto.unit,
          category: dto.category,
          consumable: dto.consumable,
          status: defaultStatus,
        },
      });
    });

    return serializeItem(created);
  }

  async updateItem(id: number, dto: UpdateItemDto) {
    await this.getItem(id);
    const updated = await this.invPrisma.invItem.update({
      where: { id: BigInt(id) },
      data: {
        name: dto.name,
        brand: dto.brand,
        description: dto.description,
        quantity: dto.quantity,
        unit: dto.unit,
        category: dto.category,
        consumable: dto.consumable,
        status: dto.status,
      },
    });
    return serializeItem(updated);
  }

  async deleteItem(id: number) {
    await this.getItem(id);
    await this.invPrisma.invItem.delete({ where: { id: BigInt(id) } });
    return { deleted: true, id };
  }

  async restockItem(id: number, dto: RestockItemDto) {
    const existing = await this.getItem(id);
    const nextQty = existing.quantity + dto.quantity;
    const nextStatus =
      existing.status === InvItemStatus.OUT_OF_STOCK
        ? existing.consumable === 1
          ? InvItemStatus.IN_STOCK
          : InvItemStatus.WORKING
        : existing.status;

    const updated = await this.invPrisma.invItem.update({
      where: { id: BigInt(id) },
      data: { quantity: nextQty, status: nextStatus },
    });
    return serializeItem(updated);
  }

  async bulkUpdateStatus(dto: BulkStatusUpdateDto) {
    const terminalStatuses: InvItemStatus[] = [
      InvItemStatus.DISPOSED,
      InvItemStatus.DONATED,
      InvItemStatus.RETURNED,
    ];
    const zeroQuantity = terminalStatuses.includes(dto.status);

    await this.invPrisma.invItem.updateMany({
      where: { id: { in: dto.itemIds.map((i) => BigInt(i)) } },
      data: zeroQuantity
        ? { status: dto.status, quantity: 0 }
        : { status: dto.status },
    });

    return { updatedCount: dto.itemIds.length, status: dto.status };
  }

  async listEmployees() {
    const users = await this.invPrisma.invUser.findMany({
      orderBy: { fname: 'asc' },
    });

    if (users.length > 0) {
      return users.map((u) => ({
        id: Number(u.id),
        name: `${u.fname} ${u.lname}`.trim(),
        email: u.email,
        position: u.position ?? 'staff',
      }));
    }

    const coreUsers = await this.corePrisma.erpUser.findMany({
      where: { isActive: true, deletedAt: null },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        position: true,
      },
      orderBy: { firstName: 'asc' },
    });

    return coreUsers.map((u) => ({
      id: Number(u.id),
      name: `${u.firstName} ${u.lastName}`.trim(),
      email: u.email,
      position: u.position ?? 'staff',
    }));
  }

  private async getUserNameMap(): Promise<Map<number, string>> {
    const employees = await this.listEmployees();
    return new Map(employees.map((e) => [e.id, e.name]));
  }

  // -------------------------------------------------------------------------
  // Requests
  // -------------------------------------------------------------------------

  async listRequests(userId?: number) {
    const where: Prisma.InvItemRequestWhereInput = userId
      ? { userId: BigInt(userId) }
      : {};
    const rows = await this.invPrisma.invItemRequest.findMany({
      where,
      include: { item: true },
      orderBy: { createdAt: 'desc' },
    });

    return rows.map((r) => ({
      id: Number(r.id),
      userId: Number(r.userId),
      itemId: Number(r.itemId),
      quantity: r.quantity,
      reason: r.reason,
      forBorrowing: r.forBorrowing,
      status: r.status,
      createdAt: r.createdAt,
      item: serializeItem(r.item),
    }));
  }

  async createRequests(userId: number, dto: CreateBulkRequestDto) {
    if (!dto.items.length) {
      throw new BadRequestException('At least one request line is required');
    }

    const created = await this.invPrisma.$transaction(async (tx) => {
      const results: Prisma.InvItemRequestGetPayload<{
        include: { item: true };
      }>[] = [];
      for (const line of dto.items) {
        const item = await tx.invItem.findUnique({
          where: { id: BigInt(line.itemId) },
        });
        if (!item) throw new NotFoundException(`Item #${line.itemId} not found`);
        if (item.quantity < line.quantity) {
          throw new BadRequestException(
            `Insufficient stock for ${item.name} (available: ${item.quantity})`,
          );
        }

        const req = await tx.invItemRequest.create({
          data: {
            userId: BigInt(userId),
            itemId: BigInt(line.itemId),
            quantity: line.quantity,
            reason: line.reason,
            forBorrowing: line.forBorrowing ?? false,
          },
          include: { item: true },
        });
        results.push(req);
      }
      return results;
    });

    return created.map((r) => ({
      id: Number(r.id),
      userId: Number(r.userId),
      itemId: Number(r.itemId),
      quantity: r.quantity,
      reason: r.reason,
      forBorrowing: r.forBorrowing,
      status: r.status,
      createdAt: r.createdAt,
      item: serializeItem(r.item),
    }));
  }

  async updateRequestStatus(
    requestId: number,
    status: 'APPROVED' | 'REJECTED',
  ) {
    return this.invPrisma.$transaction(async (tx) => {
      const req = await tx.invItemRequest.findUnique({
        where: { id: BigInt(requestId) },
        include: { item: true },
      });
      if (!req) throw new NotFoundException(`Request #${requestId} not found`);
      if (req.status !== InvRequestStatus.PENDING) {
        throw new BadRequestException('Request has already been processed');
      }

      if (status === 'APPROVED') {
        if (req.item.quantity < req.quantity) {
          throw new BadRequestException(
            `Insufficient stock for ${req.item.name} (available: ${req.item.quantity})`,
          );
        }
        const remaining = req.item.quantity - req.quantity;
        await tx.invItem.update({
          where: { id: req.itemId },
          data: {
            quantity: remaining,
            status:
              remaining === 0 && req.item.consumable === 1
                ? InvItemStatus.OUT_OF_STOCK
                : req.item.status,
          },
        });

        if (req.forBorrowing) {
          await tx.invBorrowedItem.create({
            data: {
              itemId: req.itemId,
              userId: req.userId,
              quantity: req.quantity,
            },
          });
        }
      }

      const updated = await tx.invItemRequest.update({
        where: { id: req.id },
        data: { status },
        include: { item: true },
      });

      return {
        id: Number(updated.id),
        userId: Number(updated.userId),
        itemId: Number(updated.itemId),
        quantity: updated.quantity,
        forBorrowing: updated.forBorrowing,
        status: updated.status,
        item: serializeItem(updated.item),
      };
    });
  }

  async cancelRequest(requestId: number, userId: number) {
    const req = await this.invPrisma.invItemRequest.findUnique({
      where: { id: BigInt(requestId) },
    });
    if (!req) throw new NotFoundException(`Request #${requestId} not found`);
    if (req.status !== InvRequestStatus.PENDING) {
      throw new BadRequestException('Only pending requests can be cancelled');
    }
    if (Number(req.userId) !== userId) {
      throw new BadRequestException('You can only cancel your own requests');
    }

    await this.invPrisma.invItemRequest.delete({ where: { id: req.id } });
    return { cancelled: true, id: requestId };
  }

  // -------------------------------------------------------------------------
  // Asset Management: Assign / Transfer / Borrow / Return / Dispose
  // -------------------------------------------------------------------------

  async getAssetManagement(userId?: number) {
    const [assigned, borrowed, userMap] = await Promise.all([
      this.invPrisma.invAssignedItem.findMany({
        where: userId ? { userId: BigInt(userId) } : undefined,
        include: { item: true },
        orderBy: { assignDate: 'desc' },
      }),
      this.invPrisma.invBorrowedItem.findMany({
        where: userId ? { userId: BigInt(userId) } : undefined,
        include: { item: true },
        orderBy: { borrowDate: 'desc' },
      }),
      this.getUserNameMap(),
    ]);

    return {
      assigned: assigned.map((a) => ({
        id: Number(a.id),
        userId: Number(a.userId),
        userName: userMap.get(Number(a.userId)) ?? 'N/A',
        itemId: Number(a.itemId),
        quantity: a.quantity,
        assignDate: a.assignDate,
        returnDate: a.returnDate,
        item: serializeItem(a.item),
      })),
      borrowed: borrowed.map((b) => ({
        id: Number(b.id),
        userId: Number(b.userId),
        userName: userMap.get(Number(b.userId)) ?? 'N/A',
        itemId: Number(b.itemId),
        quantity: b.quantity,
        returnItems: b.returnItems,
        borrowDate: b.borrowDate,
        returnDate: b.returnDate,
        item: serializeItem(b.item),
      })),
    };
  }

  async assignItem(dto: AssignItemDto) {
    return this.invPrisma.$transaction(async (tx) => {
      const item = await tx.invItem.findUnique({
        where: { id: BigInt(dto.itemId) },
      });
      if (!item) throw new NotFoundException(`Item #${dto.itemId} not found`);
      if (item.consumable !== 2) {
        throw new BadRequestException(
          'Only assignable assets (consumable=2) can be assigned',
        );
      }
      if (item.quantity < dto.quantity) {
        throw new BadRequestException(
          `Insufficient stock for ${item.name} (available: ${item.quantity})`,
        );
      }

      await tx.invItem.update({
        where: { id: item.id },
        data: { quantity: item.quantity - dto.quantity },
      });

      const assigned = await tx.invAssignedItem.create({
        data: {
          itemId: item.id,
          userId: BigInt(dto.userId),
          quantity: dto.quantity,
        },
        include: { item: true },
      });

      return {
        id: Number(assigned.id),
        userId: Number(assigned.userId),
        itemId: Number(assigned.itemId),
        quantity: assigned.quantity,
        assignDate: assigned.assignDate,
        returnDate: assigned.returnDate,
        item: serializeItem(assigned.item),
      };
    });
  }

  async returnAssignedItem(assignedId: number) {
    return this.invPrisma.$transaction(async (tx) => {
      const assigned = await tx.invAssignedItem.findUnique({
        where: { id: BigInt(assignedId) },
        include: { item: true },
      });
      if (!assigned) {
        throw new NotFoundException(`Assigned record #${assignedId} not found`);
      }
      if (assigned.returnDate) {
        throw new BadRequestException('Item already returned');
      }

      await tx.invItem.update({
        where: { id: assigned.itemId },
        data: {
          quantity: assigned.item.quantity + assigned.quantity,
          totalReturned: assigned.item.totalReturned + BigInt(assigned.quantity),
        },
      });

      const updated = await tx.invAssignedItem.update({
        where: { id: assigned.id },
        data: { returnDate: new Date() },
      });

      return { id: Number(updated.id), returnDate: updated.returnDate };
    });
  }

  async transferAssignedItem(assignedId: number, toUserId: number) {
    const assigned = await this.invPrisma.invAssignedItem.findUnique({
      where: { id: BigInt(assignedId) },
    });
    if (!assigned || assigned.returnDate) {
      throw new NotFoundException('Active assigned record not found');
    }

    const updated = await this.invPrisma.invAssignedItem.update({
      where: { id: assigned.id },
      data: { userId: BigInt(toUserId) },
    });
    return { id: Number(updated.id), userId: Number(updated.userId) };
  }

  async borrowItem(dto: BorrowItemDto) {
    return this.invPrisma.$transaction(async (tx) => {
      const item = await tx.invItem.findUnique({
        where: { id: BigInt(dto.itemId) },
      });
      if (!item) throw new NotFoundException(`Item #${dto.itemId} not found`);
      if (item.quantity < dto.quantity) {
        throw new BadRequestException(
          `Insufficient stock for ${item.name} (available: ${item.quantity})`,
        );
      }

      await tx.invItem.update({
        where: { id: item.id },
        data: { quantity: item.quantity - dto.quantity },
      });

      const borrowed = await tx.invBorrowedItem.create({
        data: {
          itemId: item.id,
          userId: BigInt(dto.userId),
          quantity: dto.quantity,
        },
        include: { item: true },
      });

      return {
        id: Number(borrowed.id),
        userId: Number(borrowed.userId),
        itemId: Number(borrowed.itemId),
        quantity: borrowed.quantity,
        returnItems: borrowed.returnItems,
        borrowDate: borrowed.borrowDate,
        returnDate: borrowed.returnDate,
        item: serializeItem(borrowed.item),
      };
    });
  }

  async returnBorrowedItem(borrowedId: number, dto: ReturnBorrowedDto) {
    return this.invPrisma.$transaction(async (tx) => {
      const borrowed = await tx.invBorrowedItem.findUnique({
        where: { id: BigInt(borrowedId) },
        include: { item: true },
      });
      if (!borrowed) {
        throw new NotFoundException(`Borrowed record #${borrowedId} not found`);
      }
      if (borrowed.returnDate) {
        throw new BadRequestException('Borrowed item already returned');
      }

      const remainingToReturn = borrowed.quantity - borrowed.returnItems;
      const returnCount = dto.returnItems ?? remainingToReturn;
      if (returnCount <= 0 || returnCount > remainingToReturn) {
        throw new BadRequestException(
          `Return count must be between 1 and ${remainingToReturn}`,
        );
      }

      const newReturnedTotal = borrowed.returnItems + returnCount;
      const fullyReturned = newReturnedTotal >= borrowed.quantity;

      await tx.invItem.update({
        where: { id: borrowed.itemId },
        data: {
          quantity: borrowed.item.quantity + returnCount,
          totalReturned: borrowed.item.totalReturned + BigInt(returnCount),
          status: dto.status ?? borrowed.item.status,
        },
      });

      const updated = await tx.invBorrowedItem.update({
        where: { id: borrowed.id },
        data: {
          returnItems: newReturnedTotal,
          returnDate: fullyReturned ? new Date() : null,
        },
      });

      return {
        id: Number(updated.id),
        returnItems: updated.returnItems,
        returnDate: updated.returnDate,
      };
    });
  }

  async disposeAssignedItem(assignedId: number) {
    return this.invPrisma.$transaction(async (tx) => {
      const assigned = await tx.invAssignedItem.findUnique({
        where: { id: BigInt(assignedId) },
      });
      if (!assigned) {
        throw new NotFoundException(`Assigned record #${assignedId} not found`);
      }
      await tx.invItem.update({
        where: { id: assigned.itemId },
        data: { status: InvItemStatus.DISPOSED },
      });
      await tx.invAssignedItem.update({
        where: { id: assigned.id },
        data: { returnDate: assigned.returnDate ?? new Date() },
      });
      return { disposed: true, id: assignedId };
    });
  }

  async disposeBorrowedItem(borrowedId: number) {
    return this.invPrisma.$transaction(async (tx) => {
      const borrowed = await tx.invBorrowedItem.findUnique({
        where: { id: BigInt(borrowedId) },
      });
      if (!borrowed) {
        throw new NotFoundException(`Borrowed record #${borrowedId} not found`);
      }
      await tx.invItem.update({
        where: { id: borrowed.itemId },
        data: { status: InvItemStatus.DISPOSED },
      });
      await tx.invBorrowedItem.update({
        where: { id: borrowed.id },
        data: { returnDate: borrowed.returnDate ?? new Date() },
      });
      return { disposed: true, id: borrowedId };
    });
  }

  // -------------------------------------------------------------------------
  // Mobile Scanner Sessions
  // -------------------------------------------------------------------------

  async createScannerSession(userId: number, context: 'ASSIGN' | 'BORROW') {
    const token = randomBytes(24).toString('hex');
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
    const session = await this.invPrisma.invScannerSession.create({
      data: {
        token,
        userId: BigInt(userId),
        context: context.toLowerCase(),
        expiresAt,
      },
    });

    return {
      id: Number(session.id),
      token: session.token,
      context: session.context.toUpperCase(),
      expiresAt: session.expiresAt,
    };
  }

  async getScannerSession(token: string) {
    const session = await this.invPrisma.invScannerSession.findUnique({
      where: { token },
    });
    if (!session || session.expiresAt < new Date()) {
      throw new NotFoundException('Scanner session not found or expired');
    }
    return {
      token: session.token,
      context: session.context.toUpperCase(),
      expiresAt: session.expiresAt,
    };
  }

  async executeMobileScan(
    token: string,
    itemCode: string,
    userId: number,
    quantity: number,
  ) {
    const session = await this.getScannerSession(token);
    const item = await this.invPrisma.invItem.findUnique({ where: { itemCode } });
    if (!item) {
      throw new NotFoundException(`Item with code ${itemCode} not found`);
    }

    if (session.context === 'ASSIGN') {
      return this.assignItem({ itemId: Number(item.id), userId, quantity });
    }
    return this.borrowItem({ itemId: Number(item.id), userId, quantity });
  }

  // -------------------------------------------------------------------------
  // Reports
  // -------------------------------------------------------------------------

  async getReports(year?: number) {
    const targetYear = year ?? new Date().getFullYear();
    const start = new Date(Date.UTC(targetYear, 0, 1));
    const end = new Date(Date.UTC(targetYear + 1, 0, 1));

    const [items, approvedRequests] = await Promise.all([
      this.invPrisma.invItem.findMany(),
      this.invPrisma.invItemRequest.findMany({
        where: {
          status: InvRequestStatus.APPROVED,
          createdAt: { gte: start, lt: end },
        },
        include: { item: true },
      }),
    ]);

    const mostRequestedMap = new Map<
      number,
      { itemId: number; itemCode: string; name: string; category: string; totalRequested: number }
    >();

    for (const req of approvedRequests) {
      const id = Number(req.itemId);
      const entry = mostRequestedMap.get(id) ?? {
        itemId: id,
        itemCode: req.item.itemCode,
        name: req.item.name,
        category: req.item.category,
        totalRequested: 0,
      };
      entry.totalRequested += req.quantity;
      mostRequestedMap.set(id, entry);
    }

    const mostRequested = Array.from(mostRequestedMap.values()).sort(
      (a, b) => b.totalRequested - a.totalRequested,
    );

    return {
      year: targetYear,
      totalItems: items.length,
      mostRequested,
    };
  }
}
