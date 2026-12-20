import { ok, bad } from '@/lib/http';
import { clientFromEnv } from '@/lib/client';
import { integratorRevenueForVolume } from '@/lib/multihopper';
export const dynamic = 'force-dynamic';
export async function GET() {
  try {
    const u = (await clientFromEnv().usage()) as { volumeUsd?: number };
    const v = Number(u.volumeUsd ?? 0);
    return ok({ usage: u, qualifyingVolumeUsd: v, targetUsd: 100000, progressPct: Math.min(100, (v / 100000) * 100), integratorRevenueUsd: integratorRevenueForVolume(v), revenuePerMillionUsd: integratorRevenueForVolume(1_000_000) });
  } catch (e) { return bad(e, 502); }
}
