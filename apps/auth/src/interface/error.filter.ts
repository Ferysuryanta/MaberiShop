import { randomUUID } from 'node:crypto';
import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import {
  EmailTakenError,
  InvalidCredentialsError,
  InvalidPasswordError,
} from '../domain/user.js';
import { ValidationError } from './register.schema.js';
import { InvalidRefreshTokenError } from '../domain/session.js';

const CORRELATION_HEADER = 'x-correlation-id';
const SAFE_CORRELATION_ID = /^[\w-]{1,100}$/;

interface HttpError {
  status: number;
  code: string;
  message: string;
}

@Catch()
export class ErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger(ErrorFilter.name);

  catch(error: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const header = http.getRequest<Request>().headers[CORRELATION_HEADER];
    const correlationId =
      typeof header === 'string' && SAFE_CORRELATION_ID.test(header)
        ? header
        : randomUUID();

    const { status, code, message } = toHttpError(error);
    if (status >= 500) {
      this.logger.error({ correlationId, ...describeSafely(error) });
    }
    http
      .getResponse<Response>()
      .status(status)
      .setHeader(CORRELATION_HEADER, correlationId)
      .json({ code, message, correlationId });
  }
}

function toHttpError(error: unknown): HttpError {
  if (
    error instanceof ValidationError ||
    error instanceof InvalidPasswordError
  ) {
    return { status: 400, code: 'VALIDATION_FAILED', message: error.message };
  }

  if (error instanceof InvalidCredentialsError) {
    return {
      status: 401,
      code: 'INVALID_CREDENTIALS',
      message: 'Email atau password salah',
    };
  }

  if (error instanceof InvalidRefreshTokenError) {
    return {
      status: 401,
      code: 'INVALID_REFRESH_TOKEN',
      message: 'Sesi berakhir, silakan login lagi',
    };
  }

  if (error instanceof EmailTakenError) {
    return {
      status: 409,
      code: 'EMAIL_TAKEN',
      message: 'Email sudah terdaftar',
    };
  }
  // Mencakup HttpException dari NestJS dan error dari body parser Express.
  const status = (error as { status?: unknown } | null)?.status;
  if (status === 400) {
    return { status, code: 'VALIDATION_FAILED', message: 'Data tidak valid' };
  }
  if (typeof status === 'number' && status > 400 && status < 500) {
    return {
      status,
      code: HttpStatus[status] ?? 'REQUEST_FAILED',
      message: 'Permintaan tidak dapat diproses',
    };
  }
  return {
    status: 500,
    code: 'INTERNAL_ERROR',
    message: 'Terjadi kesalahan pada server',
  };
}

/** Pesan error tidak dicatat karena Drizzle memasukkan parameter query ke sana. */
function describeSafely(error: unknown) {
  if (!(error instanceof Error)) return { name: typeof error };
  const cause = error.cause as { code?: unknown } | undefined;
  return {
    name: error.name,
    code: cause?.code ?? (error as { code?: unknown }).code,
    stack: error.stack
      ?.split('\n')
      .filter((line) => /^\s+at /.test(line))
      .join('\n'),
  };
}
