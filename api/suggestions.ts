import type { IncomingMessage, ServerResponse } from 'node:http';
import { readJsonBody, redisCmd, verifySessionToken } from './auth/_helpers.js';

interface SuggestionEntry {
  id: string;
  category: string;
  message: string;
  username: string;
  email: string;
  createdAt: string;
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'GET') {
    try {
      const url = new URL(req.url || '/', 'http://localhost');
      const key = url.searchParams.get('key') || '';
      const expected = process.env.ADMIN_STATS_KEY || 'C@pitu2009';
      if (key !== expected) {
        res.statusCode = 401;
        return res.end(JSON.stringify({ error: 'Unauthorized' }));
      }
      const rawList = await redisCmd<string[]>('LRANGE', 'yarville:suggestions', 0, 199);
      const suggestions = Array.isArray(rawList)
        ? rawList.map((item) => {
            try {
              return JSON.parse(item) as SuggestionEntry;
            } catch {
              return item;
            }
          })
        : [];
      res.statusCode = 200;
      return res.end(JSON.stringify({ total: suggestions.length, suggestions }));
    } catch (err) {
      res.statusCode = 500;
      return res.end(
        JSON.stringify({ error: err instanceof Error ? err.message : 'Erro ao listar sugestões.' })
      );
    }
  }

  if (req.method !== 'POST') {
    res.statusCode = 405;
    return res.end(JSON.stringify({ error: 'Method not allowed' }));
  }

  try {
    const body = await readJsonBody<{
      message?: string;
      category?: string;
      username?: string;
      email?: string;
    }>(req);

    const message = String(body.message || '').trim();
    const category = String(body.category || 'Ideia').trim().slice(0, 30);
    if (message.length < 5) {
      res.statusCode = 400;
      return res.end(JSON.stringify({ error: 'Escreva uma sugestão com pelo menos 5 caracteres.' }));
    }
    if (message.length > 800) {
      res.statusCode = 400;
      return res.end(JSON.stringify({ error: 'A sugestão deve ter no máximo 800 caracteres.' }));
    }

    const auth = req.headers.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
    const verifiedEmail = token ? verifySessionToken(token) : null;

    const entry: SuggestionEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      category,
      message,
      username: String(body.username || 'Jogador').trim().slice(0, 30),
      email: verifiedEmail || String(body.email || 'anônimo').trim().slice(0, 80),
      createdAt: new Date().toISOString(),
    };

    await redisCmd('LPUSH', 'yarville:suggestions', JSON.stringify(entry));

    const apiKey = process.env.RESEND_API_KEY;
    if (apiKey) {
      const from = process.env.RESEND_FROM_EMAIL || 'Yarville <onboarding@resend.dev>';
      const to = process.env.SUGGESTIONS_TO_EMAIL || 'yarvillegame@gmail.com';
      try {
        await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from,
            to: [to],
            subject: `[Yarville Sugestão · ${entry.category}] ${entry.username}`,
            html: `
              <div style="font-family: sans-serif; max-width: 520px; margin: 0 auto; padding: 20px; background: #fdf6e3; border: 2px solid #5a3d28; border-radius: 12px; color: #3e2226;">
                <h2 style="margin-top: 0;">Nova sugestão em Yarville!</h2>
                <p><strong>Categoria:</strong> ${entry.category}</p>
                <p><strong>Jogador:</strong> ${entry.username} (${entry.email})</p>
                <p><strong>Data:</strong> ${entry.createdAt}</p>
                <div style="padding: 14px; background: #fff8e7; border: 1px solid #8c6b43; border-radius: 8px; white-space: pre-wrap;">${entry.message
                  .replace(/&/g, '&amp;')
                  .replace(/</g, '&lt;')
                  .replace(/>/g, '&gt;')}</div>
              </div>
            `,
          }),
        });
      } catch {
        // Non-blocking: already saved in Redis
      }
    }

    res.statusCode = 200;
    return res.end(JSON.stringify({ ok: true }));
  } catch (err) {
    res.statusCode = 500;
    return res.end(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Erro ao enviar sugestão.' })
    );
  }
}
