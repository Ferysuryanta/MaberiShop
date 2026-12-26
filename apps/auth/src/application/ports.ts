import { NewSession } from '../domain/session.js';
import type { NewUser, User } from '../domain/user.js';

export interface UserRepository {
  /** Melempar EmailTakenError jika email sudah terdaftar. */
  insert(user: NewUser): Promise<void>;
}

export interface PasswordHasher {
  hash(password: string): Promise<string>;
}

export interface UserFinder {
  /** Email harus sudah di normalisasikan.  */
  findByEmail(email: string): Promise<NewUser | undefined>;
}

export interface PasswordVerifier {
  verify(hash: string | undefined, password: string): Promise<boolean>;
}

export interface AccessToken {
  accessToken: string;
  expiresIn: number;
}

export interface TokenIssuer {
  issue(user: User): Promise<AccessToken>;
}

export interface AuthTokens extends AccessToken {
  refreshToken: string;
}

export interface RotateSession {
  sessionId: string;
  currentHash: string;
  newHash: string;
  expiresAt: Date;
}

export interface SessionStore {
  create(session: NewSession): Promise<void>;
  rotate(input: RotateSession): Promise<User | undefined>;
  revoke(sessionId: string): Promise<void>;
}
