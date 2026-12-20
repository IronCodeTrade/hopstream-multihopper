import { createHmac, timingSafeEqual } from 'node:crypto';

export function signPayload(body: string, secret: string, timestamp: number): string {
  return createHmac('sha256', secret).update(timestamp + '.' + body).digest('hex');
}

export function verifySignature(body: string, secret: string, timestamp: number, signature: string, toleranceSec = 300, now = Math.floor(Date.now() / 1000)): boolean {
  if (!signature || Math.abs(now - timestamp) > toleranceSec) return false;
  const expected = Buffer.from(signPayload(body, secret, timestamp), 'hex');
  let given: Buffer;
  try { given = Buffer.from(signature, 'hex'); } catch { return false; }
  return given.length === expected.length && timingSafeEqual(given, expected);
}
