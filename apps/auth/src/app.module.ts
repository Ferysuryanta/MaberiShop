import { type DynamicModule, Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { RegisterUser } from './application/register-user.js';
import type { AppConfig } from './config.js';
import { Argon2PasswordHasher } from './infrastructure/argon2-password-hasher.js';
import { DatabaseModule } from './infrastructure/database/database.module.js';
import { DrizzleUserRepository } from './infrastructure/database/drizzle-user-repository.js';
import { AuthController } from './interface/auth.controller.js';
import { ErrorFilter } from './interface/error.filter.js';
import { JwtTokenIssuer } from './infrastructure/jwt-token-issuer.js';
import { LoginUser } from './application/login-user.js';
import { DrizzleSessionRepository } from './infrastructure/database/drizzle-session-repository.js';
import { LogoutUser } from './application/logout-user.js';
import { RefreshSession } from './application/refresh-session.js';

@Module({})
export class AppModule {
  static register(config: AppConfig): DynamicModule {
    return {
      module: AppModule,
      imports: [DatabaseModule.register(config.databaseUrl)],
      controllers: [AppController, AuthController],
      providers: [
        AppService,
        Argon2PasswordHasher,
        {
          provide: RegisterUser,
          useFactory: (
            users: DrizzleUserRepository,
            hasher: Argon2PasswordHasher,
          ) => new RegisterUser(users, hasher),
          inject: [DrizzleUserRepository, Argon2PasswordHasher],
        },
        {
          provide: JwtTokenIssuer,
          useFactory: () => new JwtTokenIssuer(config.jwtPrivateKey),
        },
        {
          provide: LoginUser,
          useFactory: (
            users: DrizzleUserRepository,
            hasher: Argon2PasswordHasher,
            tokens: JwtTokenIssuer,
            sessions: DrizzleSessionRepository,
          ) => new LoginUser(users, hasher, tokens, sessions),
          inject: [
            DrizzleUserRepository,
            Argon2PasswordHasher,
            JwtTokenIssuer,
            DrizzleSessionRepository,
          ],
        },
        {
          provide: RefreshSession,
          useFactory: (
            sessions: DrizzleSessionRepository,
            tokens: JwtTokenIssuer,
          ) => new RefreshSession(sessions, tokens),
          inject: [DrizzleSessionRepository, JwtTokenIssuer],
        },
        {
          provide: LogoutUser,
          useFactory: (sessions: DrizzleSessionRepository) =>
            new LogoutUser(sessions),
          inject: [DrizzleSessionRepository],
        },
        { provide: APP_FILTER, useClass: ErrorFilter },
      ],
    };
  }
}
