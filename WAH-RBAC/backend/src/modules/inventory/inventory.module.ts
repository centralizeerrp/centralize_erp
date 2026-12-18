import { Module } from '@nestjs/common';
import { InventoryPrismaService } from './inventory-prisma.service';
import { InventoryController } from './inventory.controller';
import { InventoryService } from './inventory.service';

@Module({
  controllers: [InventoryController],
  providers: [InventoryPrismaService, InventoryService],
  exports: [InventoryService],
})
export class InventoryModule {}
