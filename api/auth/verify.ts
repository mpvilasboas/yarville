import type { IncomingMessage, ServerResponse } from 'node:http';
import { normalizeEmail, readJsonBody, redisCmd, signSessionToken, type StoredUser } from './_helpers.js';

interface Req extends IncomingMessage {
  body?: { email?: string; code?: string };
}

export default async function handler(req: Req, res: ServerResponse) {
  res.setHeader('Content-Type', 'application/json');
  if (req.method !== 'POST') {
    res.statusCode = 405;
    return res.end(JSON.stringify({ error: 'Method not allowed' }));
  }

  try {
    const body = await readJsonBody<{ email?: string; code?: string }>(req);
    const email = normalizeEmail(String(body.email || ''));
    const code = String(body.code || '').trim();

    const raw = await redisCmd<string | null>('GET', `yarville:user:${email}`);
    if (!raw) {
      res.statusCode = 404;
      return res.end(JSON.stringify({ error: 'Conta não encontrada.' }));
    }

    const user = JSON.parse(raw) as StoredUser;
    if (user.verified) {
      const token = signSessionToken(email);
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ ok: true, email, token }));
    }

    if (!user.code || user.code !== code) {
      res.statusCode = 400;
      return res.end(JSON.stringify({ error: 'Código incorreto.' }));
    }

    if (user.codeExpiresAt && Date.now() > user.codeExpiresAt) {
      res.statusCode = 400;
      return res.end(JSON.stringify({ error: 'Código expirado. Crie a conta novamente para reenviar.' }));
    }

    const verifiedUser: StoredUser = {
      email: user.email,
      passwordHash: user.passwordHash,
      verified: true,
      createdAt: user.createdAt,
      lastLoginAt: new Date().toISOString(),
    };

    await redisCmd('SET', `yarville:user:${email}`, JSON.stringify(verifiedUser));
    await redisCmd('SADD', 'yarville:users', email);

    const token = signSessionToken(email);
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ ok: true, email, token }));
  } catch (err) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    return res.end(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Erro ao verificar código.' })
    );
  }
}
