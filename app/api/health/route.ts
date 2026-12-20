import { ok } from '@/lib/http';
import { clientFromEnv } from '@/lib/client';
export const dynamic = 'force-dynamic';
export async function GET() { const c = clientFromEnv(); return ok({ status: 'ok', app: 'HopStream', sandbox: c.sandbox, baseUrl: c.baseUrl }); }
