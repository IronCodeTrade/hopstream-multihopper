import { BASE_URLS, Env, Recipient, estimateFees, idempotencyKey, splitTranches } from './multihopper';

export interface ClientConfig { apiKey?: string; env?: Env }
export const isSandbox = (cfg: ClientConfig) => !cfg.apiKey;

function fakeId(prefix: string, data: string): string {
  let h = 2166136261;
  for (let i = 0; i < data.length; i++) { h ^= data.charCodeAt(i); h = Math.imul(h, 16777619); }
  return prefix + '_' + (h >>> 0).toString(16).padStart(8, '0');
}

export const SANDBOX_HOP_LIBRARY = [
  { id: 'hop_std_fast', name: 'Standard fast', hops: 3, minArrivalSec: 30 },
  { id: 'hop_balanced', name: 'Balanced', hops: 5, minArrivalSec: 120 },
  { id: 'hop_discreet', name: 'Discreet long-route', hops: 8, minArrivalSec: 900 },
  { id: 'hop_bundle', name: 'Bundle hop', hops: 10, minArrivalSec: 1800 },
];

export class MultiHopperClient {
  constructor(private cfg: ClientConfig = {}) {}
  get sandbox() { return isSandbox(this.cfg); }
  get baseUrl() { return BASE_URLS[this.cfg.env ?? 'devnet']; }

  private async call<T>(method: 'GET' | 'POST', path: string, body?: unknown): Promise<T> {
    const headers: Record<string, string> = { 'x-api-key': this.cfg.apiKey ?? '', 'Content-Type': 'application/json' };
    if (method === 'POST') headers['Idempotency-Key'] = idempotencyKey();
    const res = await fetch(this.baseUrl + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error((json as { code?: string }).code ?? 'HTTP_' + res.status);
    return json as T;
  }

  async multiSend(input: { source: string; recipients: Recipient[]; hops: number; mint?: string; externalId?: string }) {
    const total = input.recipients.reduce((a, r) => a + r.amount, 0);
    const fees = estimateFees(total, input.hops, 1);
    if (!this.sandbox) {
      return this.call('POST', '/transfers', { sourceWallet: input.source, destinations: input.recipients.map((r) => ({ wallet: r.wallet, amount: r.amount })), hops: input.hops, mint: input.mint, externalId: input.externalId });
    }
    return { mode: 'sandbox', id: fakeId('tr', JSON.stringify(input)), kind: 'multi-send', status: 'awaiting_funding', recipients: input.recipients.length, total, fees };
  }

  async discreet(input: { source: string; destination: string; amount: number; tranches: number; hops: number; mode?: 'self' | 'exchange' | 'custody' }) {
    const parts = splitTranches(input.amount, input.tranches);
    const fees = estimateFees(input.amount, input.hops, input.tranches);
    if (!this.sandbox) {
      const out = [];
      for (const p of parts) out.push(await this.call('POST', '/transfers', { sourceWallet: input.source, destinationWallet: input.destination, amount: p, hops: input.hops }));
      return { mode: 'live', transfers: out };
    }
    return { mode: 'sandbox', id: fakeId('ds', JSON.stringify(input)), kind: 'discreet-single', deliveryMode: input.mode ?? 'self', tranches: parts.map((amount, i) => ({ index: i + 1, amount, etaSec: 60 * (i + 1) * input.hops })), fees };
  }

  async hopLibrary() { return this.sandbox ? { mode: 'sandbox', hops: SANDBOX_HOP_LIBRARY } : this.call('GET', '/hop-library'); }
  async usage() { return this.sandbox ? { mode: 'sandbox', transfers: 0, volumeUsd: 0, feesUsd: 0 } : this.call('GET', '/usage'); }
}

export function clientFromEnv(): MultiHopperClient {
  return new MultiHopperClient({ apiKey: process.env.MULTIHOPPER_API_KEY || undefined, env: (process.env.MULTIHOPPER_ENV as Env) || 'devnet' });
}
