import { Injectable } from '@nestjs/common';

/**
 * Lightweight in-memory blacklist for immediate access-token revocation on logout.
 * Entries expire automatically once their JWT `exp` timestamp has passed.
 */
@Injectable()
export class TokenBlacklistService {
  private readonly revokedTokens = new Map<string, number>();
  private readonly userRevokedAfterMs = new Map<string, number>();

  /**
   * Marks a single access token (by `jti` or token hash) as revoked until its expiry.
   */
  revoke(tokenKey: string, expiresAtMs: number): void {
    this.pruneExpired();
    if (expiresAtMs > Date.now()) {
      this.revokedTokens.set(tokenKey, expiresAtMs);
    }
  }

  /**
   * Invalidates all access tokens issued for a user up to the current timestamp.
   */
  revokeAllForUser(userId: string): void {
    this.pruneExpired();
    this.userRevokedAfterMs.set(userId, Date.now());
  }

  /**
   * Checks whether an access token has been explicitly revoked or invalidated for the user.
   */
  isRevoked(
    tokenKey: string,
    userId?: string,
    issuedAtSec?: number,
    issuedAtMs?: number,
  ): boolean {
    const now = Date.now();
    const expiresAtMs = this.revokedTokens.get(tokenKey);
    if (expiresAtMs !== undefined) {
      if (expiresAtMs > now) {
        return true;
      }
      this.revokedTokens.delete(tokenKey);
    }

    if (userId) {
      const cutoffMs = this.userRevokedAfterMs.get(userId);
      if (cutoffMs !== undefined) {
        if (issuedAtMs !== undefined) {
          if (issuedAtMs <= cutoffMs) return true;
        } else if (issuedAtSec !== undefined) {
          if (issuedAtSec * 1000 < Math.floor(cutoffMs / 1000) * 1000) {
            return true;
          }
        }
      }
    }

    return false;
  }

  private pruneExpired(): void {
    const now = Date.now();
    for (const [key, exp] of this.revokedTokens.entries()) {
      if (exp <= now) {
        this.revokedTokens.delete(key);
      }
    }
  }
}
