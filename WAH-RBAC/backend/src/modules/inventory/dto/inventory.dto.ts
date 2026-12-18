import { InvItemStatus, InvScannerContext } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

export class CreateItemDto {
  @IsString()
  name!: string;

  @IsOptional()
  @IsString()
  brand?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  quantity!: number;

  @IsString()
  unit!: string;

  @IsString()
  category!: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(2)
  consumable!: number; // 0=Equipment, 1=Consumable, 2=Assignable Asset

  @IsOptional()
  @IsEnum(InvItemStatus)
  status?: InvItemStatus;
}

export class UpdateItemDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  brand?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  quantity?: number;

  @IsOptional()
  @IsString()
  unit?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(2)
  consumable?: number;

  @IsOptional()
  @IsEnum(InvItemStatus)
  status?: InvItemStatus;
}

export class RestockItemDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  quantity!: number;
}

export class BulkStatusUpdateDto {
  @IsArray()
  @Type(() => Number)
  @IsInt({ each: true })
  itemIds!: number[];

  @IsEnum(InvItemStatus)
  status!: InvItemStatus;
}

export class RequestLineDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  itemId!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  quantity!: number;

  @IsOptional()
  @IsString()
  reason?: string;

  @IsOptional()
  @IsBoolean()
  forBorrowing?: boolean;
}

export class CreateBulkRequestDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RequestLineDto)
  items!: RequestLineDto[];
}

export class AssignItemDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  itemId!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  userId!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  quantity!: number;
}

export class TransferAssignedDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  toUserId!: number;
}

export class BorrowItemDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  itemId!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  userId!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  quantity!: number;
}

export class ReturnBorrowedDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  returnItems?: number;

  @IsOptional()
  @IsEnum(InvItemStatus)
  status?: InvItemStatus;
}

export class BulkIdsDto {
  @IsArray()
  @Type(() => Number)
  @IsInt({ each: true })
  ids!: number[];
}

export class CreateScannerSessionDto {
  @IsEnum(InvScannerContext)
  context!: InvScannerContext;
}

export class MobileScanActionDto {
  @IsString()
  itemCode!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  userId!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  quantity!: number;
}
