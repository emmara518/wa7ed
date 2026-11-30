import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import type { Request, RequestHandler } from 'express';
import { config } from './config';

interface Session {
  token: string;
  expiresAt: string;
}

const tokens = new Map<string, number>();
const failedLogins = new Map<string, number[]>();

const LOGIN_WINDOW_MS = 5 * 60 * 1000;
const MAX_FAILED_LOGINS = 5;
const TOKEN_PATTERN = /^Bearer\s+([a-f0-9]{64})$/i;

function digest(value: string): Buffer {
  return createHash('sha256').update(value, 'utf8').digest();
}

/** Constant-time password comparison without leaking the configured value. */
export function verifyPassword(candidate: string): boolean {
  return timingSafeEqual(digest(candidate), digest(config.adminPassword));
}

export function clientIp(req: Request): string {
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function recentFailures(ip: string): number[] {
  const now = Date.now();
  const recent = (failedLogins.get(ip) ?? []).filter(
    (attemptedAt) => now - attemptedAt < LOGIN_WINDOW_MS
  );
  if (recent.length === 0) {
    failedLogins.delete(ip);
  } else {
    failedLogins.set(ip, recent);
  }
  return recent;
}

export const loginRateLimiter: RequestHandler = (req, res, next) => {
  if (recentFailures(clientIp(req)).length >= MAX_FAILED_LOGINS) {
    res.setHeader('Retry-After', '300');
    res.status(429).json({
      error: 'تم تجاوز عدد المحاولات المسموح بها. حاول مرة أخرى بعد 5 دقائق.',
    });
    return;
  }
  next();
};

export function recordFailedLogin(ip: string): void {
  const failures = recentFailures(ip);
  failures.push(Date.now());
  failedLogins.set(ip, failures);
}

export function clearFailedLogins(ip: string): void {
  failedLogins.delete(ip);
}

export function createSession(): Session {
  const now = Date.now();
  for (const [token, expiresAt] of tokens) {
    if (expiresAt <= now) {
      tokens.delete(token);
    }
  }

  const token = randomBytes(32).toString('hex');
  const expiresAt = now + config.tokenTtlMs;
  tokens.set(token, expiresAt);
  return { token, expiresAt: new Date(expiresAt).toISOString() };
}

export function bearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (typeof header !== 'string') {
    return null;
  }
  const match = TOKEN_PATTERN.exec(header.trim());
  return match ? match[1] : null;
}

function isSessionValid(token: string): boolean {
  const expiresAt = tokens.get(token);
  if (expiresAt === undefined) {
    return false;
  }
  if (expiresAt <= Date.now()) {
    tokens.delete(token);
    return false;
  }
  return true;
}

export const requireAdmin: RequestHandler = (req, res, next) => {
  const token = bearerToken(req);
  if (!token || !isSessionValid(token)) {
    res.status(401).json({
      error: 'الجلسة غير صالحة أو منتهية. سجّل الدخول من جديد.',
    });
    return;
  }
  next();
};

export function revokeSession(req: Request): void {
  const token = bearerToken(req);
  if (token) {
    tokens.delete(token);
  }
}
