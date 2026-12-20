import { describe, it, expect } from 'vitest';
import { parseRecipientsCsv, splitTranches, estimateFees, isValidSolanaAddress, qualifyingVolume, integratorRevenueForVolume } from '@/lib/multihopper';
import { signPayload, verifySignature } from '@/lib/webhooks';
import { MultiHopperClient } from '@/lib/client';
import { addTemplate, listTemplates } from '@/lib/templates';
const A = '9xQeWvG816bUx9EPjHmaT23yvVM2ZWbrrpZb9PusVFin';
const B = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';
describe('validation', () => {
  it('accepts valid addresses', () => expect(isValidSolanaAddress(A)).toBe(true));
  it('rejects invalid addresses', () => expect(isValidSolanaAddress('nope')).toBe(false));
});
describe('csv', () => {
  it('parses with header', () => { const r = parseRecipientsCsv('wallet,amount\n' + A + ',1\n' + B + ',2'); expect(r.recipients).toHaveLength(2); expect(r.issues).toHaveLength(0); });
  it('flags bad rows', () => expect(parseRecipientsCsv('bad,1\n' + A + ',-1').issues).toHaveLength(2));
  it('caps at 255', () => { const csv = Array.from({ length: 256 }, () => A + ',1').join('\n'); expect(parseRecipientsCsv(csv).issues.some((i) => i.message.includes('255'))).toBe(true); });
});
describe('tranches', () => {
  it('sums exactly', () => { const p = splitTranches(3.3, 7); expect(p).toHaveLength(7); expect(Math.round(p.reduce((a, b) => a + b, 0) * 1e9)).toBe(3.3e9); });
  it('rejects out-of-range', () => { expect(() => splitTranches(1, 1)).toThrow(); expect(() => splitTranches(1, 33)).toThrow(); });
});
describe('fees & revenue', () => {
  it('estimates fee split', () => { const f = estimateFees(100, 3); expect(f.percentFee).toBe(0.5); expect(f.integratorRevenue).toBe(0.25); });
  it('rejects hops', () => expect(() => estimateFees(1, 2)).toThrow('MH_013'));
  it('revenue = $2,500 per $1M', () => expect(integratorRevenueForVolume(1_000_000)).toBe(2500));
  it('qualifying volume', () => expect(qualifyingVolume(250)).toBe(100000));
});
describe('webhooks', () => {
  it('verifies valid HMAC', () => { const t = 1_700_000_000; const s = signPayload('{"a":1}', 'k', t); expect(verifySignature('{"a":1}', 'k', t, s, 300, t)).toBe(true); });
  it('rejects tampered', () => { const t = 1_700_000_000; const s = signPayload('{"a":1}', 'k', t); expect(verifySignature('{"a":2}', 'k', t, s, 300, t)).toBe(false); });
  it('rejects stale', () => { const t = 1_700_000_000; const s = signPayload('x', 'k', t); expect(verifySignature('x', 'k', t, s, 300, t + 1000)).toBe(false); });
});
describe('sandbox client & templates', () => {
  const c = new MultiHopperClient();
  it('multi-send sandbox', async () => { const r = (await c.multiSend({ source: A, recipients: [{ wallet: B, amount: 1 }], hops: 3 })) as { mode: string }; expect(r.mode).toBe('sandbox'); });
  it('discreet sandbox', async () => { const r = (await c.discreet({ source: A, destination: B, amount: 2, tranches: 4, hops: 5, mode: 'exchange' })) as { tranches: unknown[] }; expect(r.tranches).toHaveLength(4); });
  it('templates add + dedupe', () => { addTemplate({ name: 'T1', hops: 4, arrivalSec: 60 }); expect(listTemplates().length).toBeGreaterThanOrEqual(3); expect(() => addTemplate({ name: 'T1', hops: 4, arrivalSec: 60 })).toThrow('MH_022'); });
});
