import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  hashPassword,
  normalizeEmail,
  readJsonBody,
  redisCmd,
  sendVerificationEmail,
  type StoredUser,
} from './_helpers.js';

interface Req extends IncomingMessage {
  body?: { email?: string; password?: string };
}

export default async function handler(req: Req, res: ServerResponse) {
  res.setHeader('Content-Type', 'application/json');
  if (req.method !== 'POST') {
    res.statusCode = 405;
    return res.end(JSON.stringify({ error: 'Method not allowed' }));
  }

  try {
    const body = await readJsonBody<{ email?: string; password?: string }>(req);
    const email = normalizeEmail(String(body.email || ''));
    const password = String(body.password || '');

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.statusCode = 400;
      return res.end(JSON.stringify({ error: 'E-mail inválido.' }));
    }
    if (password.length < 6) {
      res.statusCode = 400;
      return res.end(JSON.stringify({ error: 'A senha deve ter pelo menos 6 caracteres.' }));
    }

    const existingRaw = await redisCmd<string | null>('GET', `yarville:user:${email}`);
    if (existingRaw) {
      const existing = JSON.parse(existingRaw) as StoredUser;
      if (existing.verified) {
        res.statusCode = 409;
        return res.end(JSON.stringify({ error: 'Este e-mail já está cadastrado. Faça login.' }));
      }
    }

    const code = String(crypto.randomInt(100000, 1000000));
    const user: StoredUser = {
      email,
      passwordHash: hashPassword(password),
      verified: false,
      code,
      codeExpiresAt: Date.now() + 15 * 60 * 1000,
      createdAt: new Date().toISOString(),
    };

    await redisCmd('SET', `yarville:user:${email}`, JSON.stringify(user));
    await sendVerificationEmail(email, code);

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ ok: true, requiresVerification: true, email }));
  } catch (err) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    return res.end(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Erro ao criar conta.' })
    );
  }
}
