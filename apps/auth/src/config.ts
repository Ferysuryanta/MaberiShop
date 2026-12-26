import { createPrivateKey, KeyObject } from 'node:crypto';
import { z } from 'zod';

export interface AppConfig {
  databaseUrl: string;
  jwtPrivateKey: KeyObject;
  port: number;
}

const environmentSchema = z.object({
  AUTH_DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  AUTH_JWT_PRIVATE_KEY: z.string().transform((value, context) => {
    const key = parseEd25519PrivateKey(value);
    if (key) return key;
    context.addIssue({
      code: 'custom',
      message: 'Kunci tidak valid',
    });
    return z.NEVER;
  }),
  PORT: z.coerce.number().int().min(1).max(65535).default(3002),
});

export function loadConfig(env: Record<string, string | undefined>): AppConfig {
  const result = environmentSchema.safeParse(env);
  if (!result.success) {
    // Hanya nama variabel yang disebut; nilainya bisa berisi password.
    const names = result.error.issues.map((issue) => issue.path.join('.'));
    throw new Error(`Konfigurasi tidak valid: ${names.join(', ')}`);
  }
  return {
    databaseUrl: result.data.AUTH_DATABASE_URL,
    jwtPrivateKey: result.data.AUTH_JWT_PRIVATE_KEY,
    port: result.data.PORT,
  };
}

function parseEd25519PrivateKey(base64: string): KeyObject | undefined {
  try {
    const key = createPrivateKey({
      key: Buffer.from(base64, 'base64'),
      format: 'der',
      type: 'pkcs8',
    });
    return key.asymmetricKeyType === 'ed25519' ? key : undefined;
  } catch {
    return undefined;
  }
}
