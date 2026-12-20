import { ok, bad } from '@/lib/http';
import { addTemplate, listTemplates } from '@/lib/templates';
export const dynamic = 'force-dynamic';
export async function GET() { return ok({ templates: listTemplates() }); }
export async function POST(req: Request) { try { const b = await req.json(); return ok(addTemplate({ name: String(b.name ?? ''), hops: Number(b.hops), arrivalSec: Number(b.arrivalSec ?? 60) })); } catch (e) { return bad(e); } }
