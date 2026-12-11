import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  normalizeEmail,
  redisCmd,
  signSessionToken,
  type StoredUser,
  verifyPassword,
} from './_helpers';

interface Req extends IncomingMessage {
  body?: { email?: string; password?: string };
}

export default async function handler(req: Req, res: ServerResponse) {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    return res.end(JSON.stringify({ error: 'Method not allowed' }));
  }

  try {
    const email = normalizeEmail(String(req.body?.email || ''));
    const password = String(req.body?.password || '');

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
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ ok: true, email, token }));
  } catch (err) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    return res.end(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Erro ao entrar.' })
    );
  }
}
