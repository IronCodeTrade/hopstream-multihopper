import { ok, bad } from '@/lib/http';
import { estimateFees } from '@/lib/multihopper';
export async function POST(req: Request) { try { const b = await req.json(); return ok(estimateFees(Number(b.amount), Number(b.hops ?? 3), Number(b.legs ?? 1))); } catch (e) { return bad(e); } }
