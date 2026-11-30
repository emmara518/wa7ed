import path from 'node:path';

const isProduction = process.env.NODE_ENV === 'production';

const DEFAULT_DEV_PASSWORD = 'wa7ed-admin';
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

function resolvePort(): number {
  const raw = process.env.PORT?.trim();
  if (raw) {
    const parsed = Number(raw);
    if (Number.isInteger(parsed) && parsed > 0 && parsed < 65536) {
      return parsed;
    }
    console.warn(`[wa7ed] Ignoring invalid PORT="${raw}".`);
  }
  // Vite owns 3000 during development, so the API defaults to 8787 there.
  return isProduction ? 3000 : 8787;
}

function resolveAdminPassword(): string {
  const fromEnv = process.env.ADMIN_PASSWORD;
  if (typeof fromEnv === 'string' && fromEnv.length > 0) {
    return fromEnv;
  }

  if (isProduction) {
    console.error(
      '[wa7ed] ADMIN_PASSWORD is required when NODE_ENV=production. Set it and restart the server.'
    );
    process.exit(1);
  }

  console.warn(
    '[wa7ed] ADMIN_PASSWORD is not set; using the insecure development default. ' +
      'Set ADMIN_PASSWORD in .env before deploying (see .env.example).'
  );
  return DEFAULT_DEV_PASSWORD;
}

const dataDir = process.env.DATA_DIR?.trim() || 'data';

export const config = {
  isProduction,
  port: resolvePort(),
  dataDir: path.resolve(process.cwd(), dataDir),
  adminPassword: resolveAdminPassword(),
  tokenTtlMs: TOKEN_TTL_MS,
} as const;
