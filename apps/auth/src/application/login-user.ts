import { normalizeEmail, InvalidCredentialsError } from '../domain/user.js';
import {
  AccessToken,
  PasswordVerifier,
  TokenIssuer,
  UserFinder,
} from './ports.js';

export interface LoginUserInput {
  email: string;
  password: string;
}

export class LoginUser {
  constructor(
    private readonly users: UserFinder,
    private readonly passwords: PasswordVerifier,
    private readonly tokens: TokenIssuer,
  ) {}

  async execute({ email, password }: LoginUserInput): Promise<AccessToken> {
    const user = await this.users.findByEmail(normalizeEmail(email));
    const valid = await this.passwords.verify(user?.passwordHash, password);
    if (!user || !valid) throw new InvalidCredentialsError();
    return this.tokens.issue(user);
  }
}
