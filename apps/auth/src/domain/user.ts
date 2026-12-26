export type Role = 'buyer' | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export interface NewUser extends User {
  passwordHash: string;
}

export class EmailTakenError extends Error {}
export class InvalidPasswordError extends Error {}
export class InvalidCredentialsError extends Error {}

export const PASSWORD_MIN_LENGTH = 12;
export const PASSWORD_MAX_LENGTH = 128;

export function assertValidPassword(password: string): void {
  const length = Array.from(password).length;
  if (length < PASSWORD_MIN_LENGTH || length > PASSWORD_MAX_LENGTH) {
    throw new InvalidPasswordError(
      `Password harus ${PASSWORD_MIN_LENGTH}-${PASSWORD_MAX_LENGTH} karakter`,
    );
  }
}

export function normalizeEmail(email: string): string {
  return email.trim().toLocaleLowerCase();
}

export function createBuyer(input: Omit<NewUser, 'role'>): NewUser {
  return {
    id: input.id,
    email: normalizeEmail(input.email),
    name: input.name.trim(),
    passwordHash: input.passwordHash,
    role: 'buyer',
  };
}
