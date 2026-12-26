import argon2 from 'argon2';
import type { PasswordHasher, PasswordVerifier } from '../application/ports.js';
import { randomUUID } from 'crypto';

export class Argon2PasswordHasher implements PasswordHasher, PasswordVerifier {
  private dummyHash?: Promise<string>;
  hash(password: string): Promise<string> {
    return argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: 19_456, // KiB
      timeCost: 2,
      parallelism: 1,
    });
  }

  async verify(hash: string | undefined, password: string): Promise<boolean> {
    if (hash !== undefined) return argon2.verify(hash, password);
    // Email tidak terdaftar: samakan waktunya agar tidak bisa ditebak.
    this.dummyHash ??= this.hash(randomUUID());
    await argon2.verify(await this.dummyHash, password);
    return false;
  }
}
