import { z } from 'zod';

export interface AppConfig {
  databaseUrl: string;
  port: number;
}

const environmentSchema = z.object({
  AUTH_DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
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
    port: result.data.PORT,
  };
}
