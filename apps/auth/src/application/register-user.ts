import { randomUUID } from 'node:crypto';
import { assertValidPassword, createBuyer, type User } from '../domain/user.js';
import type { PasswordHasher, UserRepository } from './ports.js';

export interface RegisterUserInput {
  email: string;
  password: string;
  name: string;
}

export class RegisterUser {
  constructor(
    private readonly users: UserRepository,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async execute({ email, password, name }: RegisterUserInput): Promise<User> {
    assertValidPassword(password);
    const user = createBuyer({
      id: randomUUID(),
      email,
      name,
      passwordHash: await this.passwordHasher.hash(password),
    });
    await this.users.insert(user);
    return { id: user.id, email: user.email, name: user.name, role: user.role };
  }
}
