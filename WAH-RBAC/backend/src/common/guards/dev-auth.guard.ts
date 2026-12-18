import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { CurrentUserPayload } from '../interfaces/current-user.interface';

/**
 * Temporary development guard so Inventory can be developed before Auth & RBAC land.
 * Replace with `@UseGuards(JwtAuthGuard, PermissionsGuard)` once Auth/RBAC PRs merge.
 */
@Injectable()
export class DevAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    if (!req.user) {
      const devUserId = String(req.headers['x-dev-user-id'] || '1');
      const devUser: CurrentUserPayload = {
        id: devUserId,
        email: String(req.headers['x-dev-user-email'] || 'inventory.dev@wah.ph'),
        name: String(req.headers['x-dev-user-name'] || 'Inventory Dev'),
        roles: ['admin'],
        permissions: ['inventory.*'],
      };
      req.user = devUser;
    }
    return true;
  }
}
