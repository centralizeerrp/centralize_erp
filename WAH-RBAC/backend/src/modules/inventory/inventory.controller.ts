import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { InvItemStatus } from '@prisma/inventory-client';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { DevAuthGuard } from '../../common/guards/dev-auth.guard';
import { CurrentUserPayload } from '../../common/interfaces/current-user.interface';
import {
  AssignItemDto,
  BorrowItemDto,
  BulkStatusUpdateDto,
  CreateBulkRequestDto,
  CreateItemDto,
  CreateScannerSessionDto,
  MobileScanActionDto,
  RestockItemDto,
  ReturnBorrowedDto,
  TransferAssignedDto,
  UpdateItemDto,
} from './dto/inventory.dto';
import { InventoryService } from './inventory.service';

@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventory: InventoryService) {}

  // -------------------------------------------------------------------------
  // Dashboard & Lookups
  // -------------------------------------------------------------------------

  @UseGuards(DevAuthGuard)
  @Get('dashboard')
  getDashboard() {
    return this.inventory.getDashboard();
  }

  @UseGuards(DevAuthGuard)
  @Get('employees')
  listEmployees() {
    return this.inventory.listEmployees();
  }

  // -------------------------------------------------------------------------
  // Items CRUD, Restock & Status
  // -------------------------------------------------------------------------

  @UseGuards(DevAuthGuard)
  @Get('items')
  listItems(
    @Query('search') search?: string,
    @Query('category') category?: string,
    @Query('status') status?: InvItemStatus,
    @Query('consumable') consumable?: string,
  ) {
    return this.inventory.listItems({
      search,
      category,
      status,
      consumable: consumable !== undefined ? Number(consumable) : undefined,
    });
  }

  @UseGuards(DevAuthGuard)
  @Get('items/:id')
  getItem(@Param('id', ParseIntPipe) id: number) {
    return this.inventory.getItem(id);
  }

  @UseGuards(DevAuthGuard)
  @Post('items')
  createItem(@Body() dto: CreateItemDto) {
    return this.inventory.createItem(dto);
  }

  @UseGuards(DevAuthGuard)
  @Put('items/:id')
  updateItem(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateItemDto,
  ) {
    return this.inventory.updateItem(id, dto);
  }

  @UseGuards(DevAuthGuard)
  @Delete('items/:id')
  deleteItem(@Param('id', ParseIntPipe) id: number) {
    return this.inventory.deleteItem(id);
  }

  @UseGuards(DevAuthGuard)
  @Post('items/:id/restock')
  restockItem(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: RestockItemDto,
  ) {
    return this.inventory.restockItem(id, dto);
  }

  @UseGuards(DevAuthGuard)
  @Post('items/bulk-status')
  bulkUpdateStatus(@Body() dto: BulkStatusUpdateDto) {
    return this.inventory.bulkUpdateStatus(dto);
  }

  // -------------------------------------------------------------------------
  // Item Requests
  // -------------------------------------------------------------------------

  @UseGuards(DevAuthGuard)
  @Get('requests')
  listRequests(@Query('mine') mine?: string, @CurrentUser() user?: CurrentUserPayload) {
    return this.inventory.listRequests(
      mine === 'true' && user ? Number(user.id) : undefined,
    );
  }

  @UseGuards(DevAuthGuard)
  @Post('requests')
  createRequests(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: CreateBulkRequestDto,
  ) {
    return this.inventory.createRequests(Number(user.id), dto);
  }

  @UseGuards(DevAuthGuard)
  @Put('requests/:id/:status')
  updateRequestStatus(
    @Param('id', ParseIntPipe) id: number,
    @Param('status') status: 'APPROVED' | 'REJECTED',
  ) {
    return this.inventory.updateRequestStatus(id, status);
  }

  @UseGuards(DevAuthGuard)
  @Delete('requests/:id')
  cancelRequest(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: CurrentUserPayload,
  ) {
    return this.inventory.cancelRequest(id, Number(user.id));
  }

  // -------------------------------------------------------------------------
  // Asset Management (Assign / Transfer / Borrow / Return)
  // -------------------------------------------------------------------------

  @UseGuards(DevAuthGuard)
  @Get('assets')
  getAssetManagement(
    @Query('mine') mine?: string,
    @CurrentUser() user?: CurrentUserPayload,
  ) {
    return this.inventory.getAssetManagement(
      mine === 'true' && user ? Number(user.id) : undefined,
    );
  }

  @UseGuards(DevAuthGuard)
  @Post('assets/assign')
  assignItem(@Body() dto: AssignItemDto) {
    return this.inventory.assignItem(dto);
  }

  @UseGuards(DevAuthGuard)
  @Patch('assets/assign/:id/return')
  returnAssignedItem(@Param('id', ParseIntPipe) id: number) {
    return this.inventory.returnAssignedItem(id);
  }

  @UseGuards(DevAuthGuard)
  @Patch('assets/assign/:id/transfer')
  transferAssignedItem(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: TransferAssignedDto,
  ) {
    return this.inventory.transferAssignedItem(id, dto.toUserId);
  }

  @UseGuards(DevAuthGuard)
  @Post('assets/borrow')
  borrowItem(@Body() dto: BorrowItemDto) {
    return this.inventory.borrowItem(dto);
  }

  @UseGuards(DevAuthGuard)
  @Patch('assets/borrow/:id/return')
  returnBorrowedItem(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ReturnBorrowedDto,
  ) {
    return this.inventory.returnBorrowedItem(id, dto);
  }

  @UseGuards(DevAuthGuard)
  @Delete('assets/assign/:id/dispose')
  disposeAssignedItem(@Param('id', ParseIntPipe) id: number) {
    return this.inventory.disposeAssignedItem(id);
  }

  @UseGuards(DevAuthGuard)
  @Delete('assets/borrow/:id/dispose')
  disposeBorrowedItem(@Param('id', ParseIntPipe) id: number) {
    return this.inventory.disposeBorrowedItem(id);
  }

  // -------------------------------------------------------------------------
  // Mobile Scanner Sessions (create protected, token scan public)
  // -------------------------------------------------------------------------

  @UseGuards(DevAuthGuard)
  @Post('scanner-sessions')
  createScannerSession(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: CreateScannerSessionDto,
  ) {
    return this.inventory.createScannerSession(Number(user.id), dto.context);
  }

  @Get('scanner/:token')
  getScannerSession(@Param('token') token: string) {
    return this.inventory.getScannerSession(token);
  }

  @Post('scanner/:token/scan')
  executeMobileScan(
    @Param('token') token: string,
    @Body() dto: MobileScanActionDto,
  ) {
    return this.inventory.executeMobileScan(
      token,
      dto.itemCode,
      dto.userId,
      dto.quantity,
    );
  }

  // -------------------------------------------------------------------------
  // Reports
  // -------------------------------------------------------------------------

  @UseGuards(DevAuthGuard)
  @Get('reports')
  getReports(@Query('year') year?: string) {
    return this.inventory.getReports(year ? Number(year) : undefined);
  }
}
