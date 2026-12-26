import { Body, Controller, Post } from '@nestjs/common';
import { RegisterUser } from '../application/register-user.js';
import { parseRegisterRequest } from './register.schema.js';

@Controller('v1/auth')
export class AuthController {
  constructor(private readonly registerUser: RegisterUser) {}

  @Post('register')
  register(@Body() body: unknown) {
    return this.registerUser.execute(parseRegisterRequest(body));
  }
}
