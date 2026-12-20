import { ok, bad } from '@/lib/http';
import { clientFromEnv } from '@/lib/client';
import { isValidSolanaAddress } from '@/lib/multihopper';
export async function POST(req: Request) {
  try {
    const b = await req.json();
    if (!isValidSolanaAddress(b.source) || !isValidSolanaAddress(b.destination)) throw new Error('Invalid wallet address [MH_011]');
    const mode = ['self', 'exchange', 'custody'].includes(b.mode) ? b.mode : 'self';
    return ok(await clientFromEnv().discreet({ source: b.source, destination: b.destination, amount: Number(b.amount), tranches: Number(b.tranches ?? 4), hops: Number(b.hops ?? 5), mode }));
  } catch (e) { return bad(e); }
}
