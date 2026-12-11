import type { IncomingMessage, ServerResponse } from 'node:http';
import { redisCmd, verifySessionToken } from './auth/_helpers';

interface Req extends IncomingMessage {
  body?: { save?: unknown };
}

export default async function handler(req: Req, res: ServerResponse) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  const email = verifySessionToken(token);

  if (!email) {
    res.statusCode = 401;
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ error: 'Sessão inválida.' }));
  }

  const key = `yarville:save:${email}`;

  try {
    if (req.method === 'GET') {
      const raw = await redisCmd<string | null>('GET', key);
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ save: raw ? JSON.parse(raw) : null }));
    }

    if (req.method === 'POST') {
      if (!req.body?.save) {
        res.statusCode = 400;
        return res.end(JSON.stringify({ error: 'Dados de save ausentes.' }));
      }
      await redisCmd('SET', key, JSON.stringify(req.body.save));
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify({ ok: true }));
    }

    res.statusCode = 405;
    return res.end(JSON.stringify({ error: 'Method not allowed' }));
  } catch (err) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    return res.end(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Erro ao sincronizar save.' })
    );
  }
}
