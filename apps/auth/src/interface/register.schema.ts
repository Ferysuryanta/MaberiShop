import { z } from 'zod';
import type { RegisterUserInput } from '../application/register-user.js';

export class ValidationError extends Error {}

// Panjang password diperiksa di domain.
const registerSchema = z.object({
  email: z.string().trim().pipe(z.email().max(254)),
  password: z.string(),
  name: z
    .string()
    .trim()
    .min(1)
    .max(100)
    // PostgreSQL tidak dapat menyimpan karakter NUL.
    .refine((name) => !name.includes('\0')),
});

export function parseRegisterRequest(body: unknown): RegisterUserInput {
  const result = registerSchema.safeParse(body);
  if (result.success) return result.data;

  const fields = new Set(
    result.error.issues.map((issue) => issue.path.join('.') || 'body'),
  );
  throw new ValidationError(`Data tidak valid: ${[...fields].join(', ')}`);
}
