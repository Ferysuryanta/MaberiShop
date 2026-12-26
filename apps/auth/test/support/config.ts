import { generateKeyPairSync } from 'node:crypto';
import { AppConfig } from '../../src/config.js';

export function testConfig(databaseUrl: string): AppConfig {
  const { privateKey } = generateKeyPairSync('ed25519');
  return {
    databaseUrl,
    jwtPrivateKey: privateKey,
    port: 3002,
  };
}
