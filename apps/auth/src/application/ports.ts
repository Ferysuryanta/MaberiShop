import type { NewUser } from '../domain/user.js';

export interface UserRepository {
  /** Melempar EmailTakenError jika email sudah terdaftar. */
  insert(user: NewUser): Promise<void>;
}

export interface PasswordHasher {
  hash(password: string): Promise<string>;
}
