import z from 'zod';
import { ValidationError } from './register.schema.js';
import { LoginUserInput } from '../application/login-user.js';

const loginSchema = z.object({
  email: z.string().trim().pipe(z.email().max(254)),
  password: z.string().min(1).max(512),
});

export function parseLoginRequest(body: unknown): LoginUserInput {
  const result = loginSchema.safeParse(body);
  if (result.success) return result.data;
  throw new ValidationError('Data tidak valid: periksa email dan password');
}
