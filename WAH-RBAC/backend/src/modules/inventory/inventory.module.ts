import { Module } from '@nestjs/common';
import { AuthModule } from '../../auth/auth.module';
import { InventoryPrismaService } from './inventory-prisma.service';
import { InventoryController } from './inventory.controller';
import { InventoryService } from './inventory.service';

@Module({
  imports: [AuthModule],
  controllers: [InventoryController],
  providers: [InventoryPrismaService, InventoryService],
  exports: [InventoryService],
})
export class InventoryModule {}
