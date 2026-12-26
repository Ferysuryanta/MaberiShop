import { z } from 'zod';
import { ValidationError } from './register.schema.js';

const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1).max(200),
});

export function parseRefreshTokenRequest(body: unknown): string {
  const result = refreshTokenSchema.safeParse(body);
  if (result.success) return result.data.refreshToken;
  throw new ValidationError('Data tidak valid: refreshToken');
}
