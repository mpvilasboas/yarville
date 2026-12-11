import type { IncomingMessage, ServerResponse } from 'node:http';
import { redisCmd } from './_helpers.js';

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'GET') {
    res.statusCode = 405;
    return res.end(JSON.stringify({ error: 'Method not allowed' }));
  }

  try {
    const url = new URL(req.url || '/', 'http://localhost');
    const key = url.searchParams.get('key') || '';
    const expected = process.env.ADMIN_STATS_KEY || 'C@pitu2009';

    if (key !== expected) {
      res.statusCode = 401;
      return res.end(JSON.stringify({ error: 'Unauthorized' }));
    }

    const emails = await redisCmd<string[]>('SMEMBERS', 'yarville:users');
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    return res.end(
      JSON.stringify({
        totalPlayers: Array.isArray(emails) ? emails.length : 0,
        players: Array.isArray(emails) ? emails : [],
      })
    );
  } catch (err) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    return res.end(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Erro ao buscar estatísticas.' })
    );
  }
}
