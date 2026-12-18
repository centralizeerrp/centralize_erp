import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Headers,
  Param,
  Patch,
  Put,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserStatus } from '@prisma/client';
import { IsArray, IsEnum, IsString } from 'class-validator';
import { UsersService } from './users.service';

class UpdateStatusDto {
  @IsEnum(UserStatus)
  status!: UserStatus;
}

class UpdateAccessDto {
  @IsArray()
  @IsString({ each: true })
  roleIds!: string[];

  @IsArray()
  @IsString({ each: true })
  enabledSystems!: string[];
}

@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwt: JwtService,
  ) {}

  private async assertSuperAdmin(authHeader?: string): Promise<string> {
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) throw new UnauthorizedException('Missing bearer token');

    try {
      const payload = await this.jwt.verifyAsync(token);
      const roles: string[] = payload.roles || [];
      if (!roles.includes('erp:super_admin')) {
        throw new ForbiddenException('Super Admin role required');
      }
      return payload.sub;
    } catch (err) {
      if (err instanceof ForbiddenException) throw err;
      throw new UnauthorizedException('Invalid or expired token');
    }
  }

  @Get()
  async list(@Headers('authorization') authHeader?: string) {
    await this.assertSuperAdmin(authHeader);
    return this.usersService.listAllWithMetadata();
  }

  @Patch(':id/status')
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateStatusDto,
    @Headers('authorization') authHeader?: string,
  ) {
    const actorId = await this.assertSuperAdmin(authHeader);
    return this.usersService.updateStatus(actorId, id, dto.status);
  }

  @Put(':id/access')
  async updateAccess(
    @Param('id') id: string,
    @Body() dto: UpdateAccessDto,
    @Headers('authorization') authHeader?: string,
  ) {
    const actorId = await this.assertSuperAdmin(authHeader);
    return this.usersService.updateAccess(
      actorId,
      id,
      dto.roleIds,
      dto.enabledSystems,
    );
  }
}
