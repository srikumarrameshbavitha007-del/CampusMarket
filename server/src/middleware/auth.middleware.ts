import type { NextFunction, Request, Response } from 'express';
import type { Role } from '@prisma/client';
import { prisma } from '../config/prisma.ts';
import { ApiError } from '../utils/ApiError.ts';
import { AUTH_COOKIE_NAME, verifyToken } from '../utils/jwt.ts';

export interface AuthenticatedUser {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: Role;
}

declare module 'express-serve-static-core' {
  interface Request {
    user?: AuthenticatedUser;
  }
}

function parseCookieHeader(cookieHeader: string | undefined): Record<string, string> {
  if (!cookieHeader) return {};
  const result: Record<string, string> = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const value = part.slice(idx + 1).trim();
    if (key) {
      result[key] = decodeURIComponent(value);
    }
  }
  return result;
}

function verifyCookieCsrf(req: Request): boolean {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return true;
  }
  if (req.headers['x-requested-with'] === 'XMLHttpRequest') {
    return true;
  }
  const origin = req.headers.origin;
  const rawHost =
    (req.headers['x-forwarded-host'] as string | undefined) || req.headers.host;
  const host = rawHost ? rawHost.split(',')[0].trim() : undefined;
  if (origin && host) {
    try {
      return new URL(origin).host === host;
    } catch {
      return false;
    }
  }
  return false;
}

export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    let token: string | undefined;
    let usingCookie = false;

    const authHeader = req.headers.authorization;
    if (typeof authHeader === 'string' && /^Bearer\s+/i.test(authHeader)) {
      token = authHeader.replace(/^Bearer\s+/i, '').trim();
    } else {
      const cookies = parseCookieHeader(req.headers.cookie);
      if (cookies[AUTH_COOKIE_NAME]) {
        token = cookies[AUTH_COOKIE_NAME];
        usingCookie = true;
      }
    }

    if (!token) {
      throw new ApiError(401, 'Authentication required');
    }

    if (usingCookie && !verifyCookieCsrf(req)) {
      throw new ApiError(403, 'Request origin validation failed.');
    }

    let payload;
    try {
      payload = verifyToken(token);
    } catch {
      throw new ApiError(401, 'Session expired or invalid. Please log in again.');
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
      },
    });

    if (!user) {
      throw new ApiError(401, 'Account not found. Please log in again.');
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

export function requireAdmin(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  if (!req.user) {
    next(new ApiError(401, 'Authentication required'));
    return;
  }
  if (req.user.role !== 'ADMIN') {
    next(new ApiError(403, 'Forbidden: Admin access required'));
    return;
  }
  next();
}
