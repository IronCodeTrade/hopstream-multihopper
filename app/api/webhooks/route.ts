import { ok, bad } from '@/lib/http';
import { verifySignature } from '@/lib/webhooks';
export async function POST(req: Request) {
  const body = await req.text();
  const ts = Number(req.headers.get('x-hopstream-timestamp'));
  const sig = req.headers.get('x-hopstream-signature') ?? '';
  const secret = process.env.HOPSTREAM_WEBHOOK_SECRET || 'sandbox-secret';
  if (!verifySignature(body, secret, ts, sig)) return bad(new Error('Invalid signature'), 401);
  return ok({ received: true, event: JSON.parse(body || '{}').type ?? 'unknown' });
}
