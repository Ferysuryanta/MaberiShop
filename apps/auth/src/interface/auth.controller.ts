import { Body, Controller, Header, HttpCode, Post } from '@nestjs/common';
import { RegisterUser } from '../application/register-user.js';
import { parseRegisterRequest } from './register.schema.js';
import { LoginUser } from '../application/login-user.js';
import { parseLoginRequest } from './login.schema.js';

@Controller('v1/auth')
export class AuthController {
  constructor(
    private readonly registerUser: RegisterUser,
    private readonly loginUser: LoginUser,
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
}
