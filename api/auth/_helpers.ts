import crypto from 'node:crypto';
import type { IncomingMessage } from 'node:http';

export async function readJsonBody<T = Record<string, unknown>>(
  req: IncomingMessage & { body?: unknown }
): Promise<T> {
  if (req.body && typeof req.body === 'object') {
    return req.body as T;
  }
  if (typeof req.body === 'string' && req.body.trim()) {
    return JSON.parse(req.body) as T;
  }
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  return raw ? (JSON.parse(raw) as T) : ({} as T);
}

export interface StoredUser {
  email: string;
  username?: string;
  passwordHash: string;
  verified: boolean;
  code?: string;
  codeExpiresAt?: number;
  resetCode?: string;
  resetCodeExpiresAt?: number;
  createdAt: string;
  lastLoginAt?: string;
}

function getRedisConfig(): { url: string; token: string } {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) {
    throw new Error('Missing Redis config (KV_REST_API_URL / UPSTASH_REDIS_REST_URL)');
  }
  return { url, token };
}

export async function redisCmd<T = unknown>(...args: Array<string | number>): Promise<T> {
  const { url, token } = getRedisConfig();
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(args),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Redis error (${res.status}): ${errText}`);
  }
  const data = (await res.json()) as { result: T; error?: string };
  if (data.error) throw new Error(data.error);
  return data.result;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, originalHex] = stored.split(':');
  if (!salt || !originalHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, 'hex');
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

export function signSessionToken(email: string): string {
  const secret = process.env.AUTH_SECRET || process.env.RESEND_API_KEY || 'yarville-dev-secret';
  const payload = Buffer.from(
    JSON.stringify({ email, iat: Date.now() }),
    'utf8'
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string): string | null {
  try {
    const [payload, sig] = token.split('.');
    if (!payload || !sig) return null;
    const secret = process.env.AUTH_SECRET || process.env.RESEND_API_KEY || 'yarville-dev-secret';
    const expectedSig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
    const a = Buffer.from(sig, 'utf8');
    const b = Buffer.from(expectedSig, 'utf8');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      email?: string;
    };
    return parsed.email ? normalizeEmail(parsed.email) : null;
  } catch {
    return null;
  }
}

export async function sendVerificationEmail(toEmail: string, code: string): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error('Missing RESEND_API_KEY environment variable');
  }
  const from = process.env.RESEND_FROM_EMAIL || 'Yarville <onboarding@resend.dev>';

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [toEmail],
      subject: 'Seu código de acesso — Yarville',
      html: `
        <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; background: #fdf6e3; border: 2px solid #5a3d28; border-radius: 12px; color: #3e2226;">
          <h2 style="margin-top: 0;">Bem-vindo a Yarville!</h2>
          <p>Use o código abaixo para confirmar sua conta e começar a jogar:</p>
          <div style="font-size: 28px; font-weight: bold; letter-spacing: 6px; text-align: center; padding: 14px; background: #fef08a; border: 2px solid #3e2226; border-radius: 8px; margin: 16px 0;">
            ${code}
          </div>
          <p style="font-size: 12px; color: #6b3e2e;">Este código expira em 15 minutos. Se você não criou uma conta em Yarville, ignore este e-mail.</p>
        </div>
      `,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Resend error (${res.status}): ${errText}`);
  }
}
