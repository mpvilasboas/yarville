import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  hashPassword,
  normalizeEmail,
  readJsonBody,
  redisCmd,
  signSessionToken,
  type StoredUser,
} from './_helpers.js';

interface Req extends IncomingMessage {
  body?: { email?: string; password?: string };
}

async function trySendWelcomeEmail(toEmail: string): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return;
  const from = process.env.RESEND_FROM_EMAIL || 'Yarville <onboarding@resend.dev>';
  try {
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [toEmail],
        subject: 'Bem-vindo a Yarville!',
        html: `
          <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; background: #fdf6e3; border: 2px solid #5a3d28; border-radius: 12px; color: #3e2226;">
            <h2 style="margin-top: 0;">Conta criada em Yarville!</h2>
            <p>Seu progresso agora fica salvo na nuvem com o seu e-mail (${toEmail}) e senha.</p>
            <p style="font-size: 12px; color: #6b3e2e;">Bom jogo!</p>
          </div>
        `,
      }),
    });
  } catch {
    // Non-blocking: without a verified custom domain, Resend only sends to the owner email
  }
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

    const nowIso = new Date().toISOString();
    const user: StoredUser = {
      email,
      passwordHash: hashPassword(password),
      verified: true,
      createdAt: nowIso,
      lastLoginAt: nowIso,
    };

    await redisCmd('SET', `yarville:user:${email}`, JSON.stringify(user));
    await redisCmd('SADD', 'yarville:users', email);
    await trySendWelcomeEmail(email);

    const token = signSessionToken(email);
    res.statusCode = 200;
    return res.end(JSON.stringify({ ok: true, email, token }));
  } catch (err) {
    res.statusCode = 500;
    return res.end(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Erro ao criar conta.' })
    );
  }
}
