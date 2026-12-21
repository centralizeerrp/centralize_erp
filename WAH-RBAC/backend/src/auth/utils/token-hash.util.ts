import { createHash } from 'crypto';

/**
 * Computes a deterministic SHA-256 hex digest for storing/comparing opaque or JWT tokens.
 */
export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}
