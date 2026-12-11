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
  body?: { username?: string; email?: string; password?: string; lang?: string };
}

const PT_COUNTRIES = new Set(['BR', 'PT', 'AO', 'MZ', 'CV', 'GW', 'ST', 'TL']);

async function trySendWelcomeEmail(toEmail: string, isPt: boolean): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return;
  const from = process.env.RESEND_FROM_EMAIL || 'Yarville <onboarding@resend.dev>';

  const subject = isPt ? 'Bem-vindo a Yarville!' : 'Welcome to Yarville!';
  const html = isPt
    ? `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; background: #fdf6e3; border: 2px solid #5a3d28; border-radius: 12px; color: #3e2226;">
        <h2 style="margin-top: 0;">Conta criada em Yarville!</h2>
        <p>Obrigado por aceitar o desafio de Yarville! Seu progresso agora fica salvo na nuvem vinculado ao seu e-mail (${toEmail}) e senha.</p>
        <p>Você está jogando a versão 1.0 (Capítulo 1). Siga o Instagram de Yarville para receber novidades e saber quando os próximos capítulos chegarem!</p>
        <p style="font-size: 12px; color: #6b3e2e;">Bom jogo!</p>
      </div>
    `
    : `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; background: #fdf6e3; border: 2px solid #5a3d28; border-radius: 12px; color: #3e2226;">
        <h2 style="margin-top: 0;">Welcome to Yarville!</h2>
        <p>Thanks for taking on the Yarville challenge! Your progress is now saved to the cloud with your email (${toEmail}) and password.</p>
        <p>You are playing version 1.0 (Chapter 1). Follow Yarville on Instagram for updates and upcoming chapters!</p>
        <p style="font-size: 12px; color: #6b3e2e;">Have fun playing!</p>
      </div>
    `;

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
        subject,
        html,
      }),
    });
  } catch {
    // Non-blocking fallback
  }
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
    const body = await readJsonBody<{ username?: string; email?: string; password?: string; lang?: string }>(req);
    const username = String(body.username || '').trim();
    const email = normalizeEmail(String(body.email || ''));
    const password = String(body.password || '');

    const countryHeader = req.headers['x-vercel-ip-country'];
    const country = Array.isArray(countryHeader)
      ? countryHeader[0]?.toUpperCase()
      : String(countryHeader || '').toUpperCase();
    const isPt =
      body.lang === 'pt-BR' || (body.lang !== 'en' && PT_COUNTRIES.has(country));

    if (!username || username.length < 2) {
      res.statusCode = 400;
      return res.end(
        JSON.stringify({
          error: isPt
            ? 'Escolha um usuário / nick com pelo menos 2 caracteres.'
            : 'Choose a username with at least 2 characters.',
        })
      );
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.statusCode = 400;
      return res.end(
        JSON.stringify({ error: isPt ? 'E-mail inválido.' : 'Invalid email address.' })
      );
    }
    if (password.length < 6) {
      res.statusCode = 400;
      return res.end(
        JSON.stringify({
          error: isPt
            ? 'A senha deve ter pelo menos 6 caracteres.'
            : 'Password must be at least 6 characters.',
        })
      );
    }

    const existingRaw = await redisCmd<string | null>('GET', `yarville:user:${email}`);
    if (existingRaw) {
      const existing = JSON.parse(existingRaw) as StoredUser;
      if (existing.verified) {
        res.statusCode = 409;
        return res.end(
          JSON.stringify({
            error: isPt
              ? 'Este e-mail já está cadastrado. Faça login.'
              : 'This email is already registered. Please sign in.',
          })
        );
      }
    }

    const nowIso = new Date().toISOString();
    const user: StoredUser = {
      email,
      username,
      passwordHash: hashPassword(password),
      verified: true,
      createdAt: nowIso,
      lastLoginAt: nowIso,
    };

    await redisCmd('SET', `yarville:user:${email}`, JSON.stringify(user));
    await redisCmd('SADD', 'yarville:users', email);
    await trySendWelcomeEmail(email, isPt);

    const token = signSessionToken(email);
    res.statusCode = 200;
    return res.end(JSON.stringify({ ok: true, email, username, token }));
  } catch (err) {
    res.statusCode = 500;
    return res.end(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Erro ao criar conta.' })
    );
  }
}
