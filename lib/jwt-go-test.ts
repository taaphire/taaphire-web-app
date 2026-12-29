import { generateToken, getJwtConfig, toBearerToken, type GenerateTokenInput } from './jwt';

/**
 * Small interface/harness to test a generated JWT against a running Go server.
 *
 * Usage (examples):
 *   npx tsx lib/jwt-go-test.ts
 *   GO_TEST_URL=http://localhost:8080/api/protected npx tsx lib/jwt-go-test.ts
 *   JWT_SECRET=... JWT_ISSUER=... JWT_AUDIENCE=... npx tsx lib/jwt-go-test.ts
 *
 * The Go server should verify:
 * - HS256 signature with same JWT_SECRET
 * - iss == JWT_ISSUER
 * - aud == JWT_AUDIENCE
 * - exp not expired
 */

export interface GoJwtTestOptions {
  url: string; // Go endpoint to hit
  method?: 'GET' | 'POST';
  body?: unknown;
  tokenInput?: Partial<GenerateTokenInput>;
  config?: Partial<ReturnType<typeof getJwtConfig>>;
}

export async function testJwtAgainstGoServer(options: GoJwtTestOptions) {
  const config = getJwtConfig(options.config);
  const token = generateToken(
    {
      sub: options.tokenInput?.sub || 'test-user-id',
      email: options.tokenInput?.email || 'test@taaphire.com',
      role: options.tokenInput?.role || 'talent',
      username: options.tokenInput?.username || 'testuser',
      expiresInSeconds: options.tokenInput?.expiresInSeconds ?? 60 * 15, // 15 min for tests
      extra: options.tokenInput?.extra || { source: 'jwt-go-test' },
    },
    config,
  );

  const res = await fetch(options.url, {
    method: options.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: toBearerToken(token),
    },
    body: options.method === 'POST' ? JSON.stringify(options.body ?? {}) : undefined,
  });

  const text = await res.text();
  let data: unknown = text;
  try {
    data = JSON.parse(text);
  } catch {
    // leave as text
  }

  return {
    ok: res.ok,
    status: res.status,
    url: options.url,
    configUsed: {
      issuer: config.issuer,
      audience: config.audience,
      expiresInSeconds: config.expiresInSeconds,
      secretSet: Boolean(config.secret && config.secret !== 'CHANGE_ME_IN_ENV_DEV_ONLY'),
    },
    token,
    response: data,
  };
}

async function main() {
  const url = process.env.GO_TEST_URL || 'http://localhost:8080/api/auth/verify-jwt';
  const result = await testJwtAgainstGoServer({
    url,
    method: (process.env.GO_TEST_METHOD as 'GET' | 'POST') || 'GET',
  });

  // Print token + response so it can be used manually (curl/Postman) too.
  console.log(JSON.stringify(result, null, 2));
  if (!result.ok) process.exit(1);
}

// Run when executed directly with tsx/node-ts runtime.
if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
