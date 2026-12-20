import { ok, bad } from '@/lib/http';
import { clientFromEnv } from '@/lib/client';
import { isValidSolanaAddress, parseRecipientsCsv, MAX_RECIPIENTS } from '@/lib/multihopper';
export async function POST(req: Request) {
  try {
    const b = await req.json();
    if (!isValidSolanaAddress(b.source)) throw new Error('Invalid source wallet [MH_011]');
    const { recipients, issues } = parseRecipientsCsv(String(b.csv ?? ''));
    if (issues.length) return bad(new Error(JSON.stringify(issues)));
    if (!recipients.length || recipients.length > MAX_RECIPIENTS) throw new Error('Need 1-' + MAX_RECIPIENTS + ' recipients');
    return ok(await clientFromEnv().multiSend({ source: b.source, recipients, hops: Number(b.hops ?? 3) }));
  } catch (e) { return bad(e); }
}
