import type { IncomingMessage, ServerResponse } from 'node:http';

const LAUNCH_AT = new Date('2026-12-11T18:30:00-03:00').getTime();

export default function handler(_req: IncomingMessage, res: ServerResponse) {
  const now = Date.now();
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.statusCode = 200;
  res.end(
    JSON.stringify({
      now,
      launchAt: LAUNCH_AT,
      launched: now >= LAUNCH_AT,
    })
  );
}
