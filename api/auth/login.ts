import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  normalizeEmail,
  readJsonBody,
  redisCmd,
  signSessionToken,
  type StoredUser,
  verifyPassword,
} from './_helpers.js';

interface Req extends IncomingMessage {
  body?: { email?: string; password?: string };
}

const LAUNCH_AT = new Date('2026-12-11T18:30:00-03:00').getTime();

export default async function handler(req: Req, res: ServerResponse) {
  res.setHeader('Content-Type', 'application/json');
  if (req.method !== 'POST') {
    res.statusCode = 405;
    return res.end(JSON.stringify({ error: 'Method not allowed' }));
  }
  if (Date.now() < LAUNCH_AT) {
    res.statusCode = 403;
    return res.end(
      JSON.stringify({ error: 'Yarville abre às 18h30 (horário de Brasília)!' })
    );
  }

  try {
    const body = await readJsonBody<{ email?: string; password?: string }>(req);
    const email = normalizeEmail(String(body.email || ''));
    const password = String(body.password || '');

    const raw = await redisCmd<string | null>('GET', `yarville:user:${email}`);
    if (!raw) {
      res.statusCode = 401;
      return res.end(JSON.stringify({ error: 'E-mail ou senha incorretos.' }));
    }

    const user = JSON.parse(raw) as StoredUser;
    if (!verifyPassword(password, user.passwordHash)) {
      res.statusCode = 401;
      return res.end(JSON.stringify({ error: 'E-mail ou senha incorretos.' }));
    }

    if (!user.verified) {
      res.statusCode = 403;
      return res.end(
        JSON.stringify({
          error: 'E-mail ainda não confirmado. Digite o código enviado para você.',
          requiresVerification: true,
        })
      );
    }

    user.lastLoginAt = new Date().toISOString();
    await redisCmd('SET', `yarville:user:${email}`, JSON.stringify(user));

    const token = signSessionToken(email);
    const username = user.username || email.split('@')[0];
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ ok: true, email, username, token }));
  } catch (err) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    return res.end(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Erro ao entrar.' })
    );
  }
}
