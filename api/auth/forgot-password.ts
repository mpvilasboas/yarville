import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { normalizeEmail, readJsonBody, redisCmd, type StoredUser } from './_helpers.js';

const PT_COUNTRIES = new Set(['BR', 'PT', 'AO', 'MZ', 'CV', 'GW', 'ST', 'TL']);

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  res.setHeader('Content-Type', 'application/json');
  if (req.method !== 'POST') {
    res.statusCode = 405;
    return res.end(JSON.stringify({ error: 'Method not allowed' }));
  }

  try {
    const body = await readJsonBody<{ email?: string; lang?: string }>(req);
    const email = normalizeEmail(String(body.email || ''));

    const countryHeader = req.headers['x-vercel-ip-country'];
    const country = Array.isArray(countryHeader)
      ? countryHeader[0]?.toUpperCase()
      : String(countryHeader || '').toUpperCase();
    const isPt =
      body.lang === 'pt-BR' || (body.lang !== 'en' && PT_COUNTRIES.has(country));

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.statusCode = 400;
      return res.end(
        JSON.stringify({ error: isPt ? 'E-mail inválido.' : 'Invalid email address.' })
      );
    }

    const raw = await redisCmd<string | null>('GET', `yarville:user:${email}`);
    if (!raw) {
      res.statusCode = 404;
      return res.end(
        JSON.stringify({
          error: isPt ? 'Nenhuma conta encontrada com este e-mail.' : 'No account found with this email.',
        })
      );
    }

    const user = JSON.parse(raw) as StoredUser;
    const resetCode = String(crypto.randomInt(100000, 1000000));
    user.resetCode = resetCode;
    user.resetCodeExpiresAt = Date.now() + 15 * 60 * 1000;
    await redisCmd('SET', `yarville:user:${email}`, JSON.stringify(user));

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      res.statusCode = 500;
      return res.end(JSON.stringify({ error: 'Missing RESEND_API_KEY' }));
    }
    const from = process.env.RESEND_FROM_EMAIL || 'Yarville <onboarding@resend.dev>';

    const emailRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [email],
        subject: isPt ? 'Recuperação de senha — Yarville' : 'Password reset — Yarville',
        html: isPt
          ? `
            <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; background: #fdf6e3; border: 2px solid #5a3d28; border-radius: 12px; color: #3e2226;">
              <h2 style="margin-top: 0;">Recuperar senha em Yarville</h2>
              <p>Use o código abaixo para definir uma nova senha:</p>
              <div style="font-size: 28px; font-weight: bold; letter-spacing: 6px; text-align: center; padding: 14px; background: #fef08a; border: 2px solid #3e2226; border-radius: 8px; margin: 16px 0;">
                ${resetCode}
              </div>
              <p style="font-size: 12px; color: #6b3e2e;">Este código expira em 15 minutos. Se você não pediu para trocar a senha, ignore este e-mail.</p>
            </div>
          `
          : `
            <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; background: #fdf6e3; border: 2px solid #5a3d28; border-radius: 12px; color: #3e2226;">
              <h2 style="margin-top: 0;">Reset your Yarville password</h2>
              <p>Use the code below to set a new password:</p>
              <div style="font-size: 28px; font-weight: bold; letter-spacing: 6px; text-align: center; padding: 14px; background: #fef08a; border: 2px solid #3e2226; border-radius: 8px; margin: 16px 0;">
                ${resetCode}
              </div>
              <p style="font-size: 12px; color: #6b3e2e;">This code expires in 15 minutes. If you didn't request a reset, you can ignore this email.</p>
            </div>
          `,
      }),
    });

    if (!emailRes.ok) {
      const errText = await emailRes.text();
      res.statusCode = 502;
      return res.end(JSON.stringify({ error: `Resend error (${emailRes.status}): ${errText}` }));
    }

    res.statusCode = 200;
    return res.end(JSON.stringify({ ok: true, email }));
  } catch (err) {
    res.statusCode = 500;
    return res.end(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Erro ao enviar código.' })
    );
  }
}
