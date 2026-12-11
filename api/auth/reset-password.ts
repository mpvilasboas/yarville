import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  hashPassword,
  normalizeEmail,
  readJsonBody,
  redisCmd,
  signSessionToken,
  type StoredUser,
} from './_helpers.js';

const PT_COUNTRIES = new Set(['BR', 'PT', 'AO', 'MZ', 'CV', 'GW', 'ST', 'TL']);

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  res.setHeader('Content-Type', 'application/json');
  if (req.method !== 'POST') {
    res.statusCode = 405;
    return res.end(JSON.stringify({ error: 'Method not allowed' }));
  }

  try {
    const body = await readJsonBody<{
      email?: string;
      code?: string;
      newPassword?: string;
      lang?: string;
    }>(req);
    const email = normalizeEmail(String(body.email || ''));
    const code = String(body.code || '').trim();
    const newPassword = String(body.newPassword || '');

    const countryHeader = req.headers['x-vercel-ip-country'];
    const country = Array.isArray(countryHeader)
      ? countryHeader[0]?.toUpperCase()
      : String(countryHeader || '').toUpperCase();
    const isPt =
      body.lang === 'pt-BR' || (body.lang !== 'en' && PT_COUNTRIES.has(country));

    if (newPassword.length < 6) {
      res.statusCode = 400;
      return res.end(
        JSON.stringify({
          error: isPt
            ? 'A nova senha deve ter pelo menos 6 caracteres.'
            : 'New password must be at least 6 characters.',
        })
      );
    }

    const raw = await redisCmd<string | null>('GET', `yarville:user:${email}`);
    if (!raw) {
      res.statusCode = 404;
      return res.end(
        JSON.stringify({ error: isPt ? 'Conta não encontrada.' : 'Account not found.' })
      );
    }

    const user = JSON.parse(raw) as StoredUser;
    if (!user.resetCode || user.resetCode !== code) {
      res.statusCode = 400;
      return res.end(
        JSON.stringify({ error: isPt ? 'Código incorreto.' : 'Incorrect code.' })
      );
    }
    if (user.resetCodeExpiresAt && Date.now() > user.resetCodeExpiresAt) {
      res.statusCode = 400;
      return res.end(
        JSON.stringify({
          error: isPt ? 'Código expirado. Peça um novo código.' : 'Code expired. Request a new one.',
        })
      );
    }

    const updatedUser: StoredUser = {
      email: user.email,
      username: user.username,
      passwordHash: hashPassword(newPassword),
      verified: true,
      createdAt: user.createdAt,
      lastLoginAt: new Date().toISOString(),
    };
    await redisCmd('SET', `yarville:user:${email}`, JSON.stringify(updatedUser));

    const token = signSessionToken(email);
    const username = updatedUser.username || email.split('@')[0];
    res.statusCode = 200;
    return res.end(JSON.stringify({ ok: true, email, username, token }));
  } catch (err) {
    res.statusCode = 500;
    return res.end(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Erro ao redefinir senha.' })
    );
  }
}
