import { Body, Controller, Header, HttpCode, Post } from '@nestjs/common';
import { RegisterUser } from '../application/register-user.js';
import { parseRegisterRequest } from './register.schema.js';
import { LoginUser } from '../application/login-user.js';
import { parseLoginRequest } from './login.schema.js';
import { RefreshSession } from '../application/refresh-session.js';
import { LogoutUser } from '../application/logout-user.js';
import { parseRefreshTokenRequest } from './refresh-token.schema.js';

@Controller('v1/auth')
export class AuthController {
  constructor(
    private readonly registerUser: RegisterUser,
    private readonly loginUser: LoginUser,
    private readonly refreshSession: RefreshSession,
    private readonly logoutUser: LogoutUser,
  ) {}

  @Post('register')
  register(@Body() body: unknown) {
    return this.registerUser.execute(parseRegisterRequest(body));
  }

  @Post('login')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  async login(@Body() body: unknown) {
    const token = await this.loginUser.execute(parseLoginRequest(body));
    return {
      ...token,
      tokenType: 'Bearer',
    };
  }

  @Post('refresh')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  async refresh(@Body() body: unknown) {
    const token = await this.refreshSession.execute(
      parseRefreshTokenRequest(body),
    );
    return {
      ...token,
      tokenType: 'Bearer',
    };
  }

  @Post('logout')
  @HttpCode(204)
  async logout(@Body() body: unknown) {
    await this.logoutUser.execute(parseRefreshTokenRequest(body));
  }
}
