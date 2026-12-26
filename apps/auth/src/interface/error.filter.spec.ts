import {
  type ArgumentsHost,
  BadRequestException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  EmailTakenError,
  InvalidCredentialsError,
  InvalidPasswordError,
} from '../domain/user.js';
import { ErrorFilter } from './error.filter.js';
import { ValidationError } from './register.schema.js';
import { InvalidRefreshTokenError } from '../domain/session.js';

function handle(error: unknown, correlationId?: string) {
  const response = {
    status: vi.fn().mockReturnThis(),
    setHeader: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
  };
  const request = { headers: { 'x-correlation-id': correlationId } };
  const host = {
    switchToHttp: () => ({
      getRequest: () => request,
      getResponse: () => response,
    }),
  } as unknown as ArgumentsHost;

  new ErrorFilter().catch(error, host);
  return {
    status: response.status.mock.calls[0][0] as number,
    body: response.json.mock.calls[0][0] as Record<string, string>,
    setHeader: response.setHeader,
  };
}

describe('ErrorFilter', () => {
  const log = vi.spyOn(Logger.prototype, 'error');
  beforeEach(() => void log.mockReset().mockImplementation(() => {}));
  afterEach(() => void vi.clearAllMocks());

  it.each([
    [new ValidationError('x'), 400, 'VALIDATION_FAILED'],
    [new InvalidPasswordError('x'), 400, 'VALIDATION_FAILED'],
    [new BadRequestException(), 400, 'VALIDATION_FAILED'],
    [new InvalidCredentialsError(), 401, 'INVALID_CREDENTIALS'],
    [new InvalidRefreshTokenError(), 401, 'INVALID_REFRESH_TOKEN'],
    [new EmailTakenError(), 409, 'EMAIL_TAKEN'],
    [new NotFoundException(), 404, 'NOT_FOUND'],
    [
      Object.assign(new Error('too large'), { status: 413 }),
      413,
      'PAYLOAD_TOO_LARGE',
    ],
    [new Error('x'), 500, 'INTERNAL_ERROR'],
    ['bukan error', 500, 'INTERNAL_ERROR'],
  ])('memetakan %s ke %i %s', (error, status, code) => {
    const result = handle(error);
    expect(result.status).toBe(status);
    expect(result.body).toEqual({
      code,
      message: expect.any(String),
      correlationId: expect.stringMatching(/^[0-9a-f-]{36}$/),
    });
  });

  it('meneruskan correlation ID dari klien', () => {
    const { body, setHeader } = handle(new EmailTakenError(), 'req-123');
    expect(body.correlationId).toBe('req-123');
    expect(setHeader).toHaveBeenCalledWith('x-correlation-id', 'req-123');
  });

  it.each(['ada spasi', 'baris\nbaru', 'a'.repeat(101), ''])(
    'mengganti correlation ID tidak aman %j',
    (value) => {
      expect(handle(new EmailTakenError(), value).body.correlationId).toMatch(
        /^[0-9a-f-]{36}$/,
      );
    },
  );

  it('tidak membocorkan parameter query di respons maupun log', () => {
    const error = new Error('Failed query: insert params: $argon2id$rahasia', {
      cause: Object.assign(new Error('Key (email)=(budi@example.com)'), {
        code: '23514',
      }),
    });
    const { body } = handle(error, 'req-123');
    const logged = JSON.stringify(log.mock.calls);

    expect(logged).toContain('23514');
    expect(logged).toContain('req-123');
    expect(logged + JSON.stringify(body)).not.toMatch(/argon2id|budi@/);
  });
});
