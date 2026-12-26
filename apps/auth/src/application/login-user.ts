import { randomUUID } from 'node:crypto';
import { normalizeEmail, InvalidCredentialsError } from '../domain/user.js';
import {
  AccessToken,
  AuthTokens,
  PasswordVerifier,
  SessionStore,
  TokenIssuer,
  UserFinder,
} from './ports.js';
import { createRefreshToken, sessionExpiresAt } from '../domain/session.js';

export interface LoginUserInput {
  email: string;
  password: string;
  deviceName: string;
}

export class LoginUser {
  constructor(
    private readonly users: UserFinder,
    private readonly passwords: PasswordVerifier,
    private readonly tokens: TokenIssuer,
    private readonly sessions: Pick<SessionStore, 'create'>,
  ) {}

  async execute(input: LoginUserInput): Promise<AuthTokens> {
    const user = await this.users.findByEmail(normalizeEmail(input.email));
    const valid = await this.passwords.verify(
      user?.passwordHash,
      input.password,
    );
    if (!user || !valid) throw new InvalidCredentialsError();

    const sessionId = randomUUID();
    const refreshToken = createRefreshToken(sessionId);
    await this.sessions.create({
      id: sessionId,
      userId: user.id,
      deviceName: input.deviceName,
      refreshTokenHash: refreshToken.hash,
      expiresAt: sessionExpiresAt(),
    });

    const accessToken = await this.tokens.issue(user);
    return { ...accessToken, refreshToken: refreshToken.token };
  }
}
