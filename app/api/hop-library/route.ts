import { ok, bad } from '@/lib/http';
import { clientFromEnv } from '@/lib/client';
export const dynamic = 'force-dynamic';
export async function GET() { try { return ok(await clientFromEnv().hopLibrary()); } catch (e) { return bad(e, 502); } }
