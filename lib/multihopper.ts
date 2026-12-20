import bs58 from 'bs58';

export const MAX_RECIPIENTS = 255;
export const MIN_TRANCHES = 2;
export const MAX_TRANCHES = 32;
export const MIN_HOPS = 3;
export const MAX_HOPS = 10;
export const PERCENT_FEE = 0.005; // 0.5% full-rate fee
export const INTEGRATOR_SHARE = 0.5; // 50/50 split -> 0.25% to integrator
export const PER_HOP_FEE_SOL = 0.000005; // network fee estimate per hop (illustrative)

export type Env = 'devnet' | 'mainnet';
export const BASE_URLS: Record<Env, string> = {
  devnet: 'https://devnet.multihopper.com/api/v1',
  mainnet: 'https://multihopper.com/api/v1',
};

export interface Recipient { wallet: string; amount: number; label?: string }
export interface ValidationIssue { row: number; message: string }

export function isValidSolanaAddress(addr: string): boolean {
  if (typeof addr !== 'string' || addr.length < 32 || addr.length > 44) return false;
  try { return bs58.decode(addr).length === 32; } catch { return false; }
}

/** Parse "wallet,amount[,label]" CSV (header optional). */
export function parseRecipientsCsv(csv: string): { recipients: Recipient[]; issues: ValidationIssue[] } {
  const recipients: Recipient[] = [];
  const issues: ValidationIssue[] = [];
  const lines = csv.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  lines.forEach((line, i) => {
    const [wallet, amountRaw, label] = line.split(',').map((s) => s.trim());
    if (i === 0 && /wallet/i.test(wallet ?? '')) return; // header
    const amount = Number(amountRaw);
    if (!isValidSolanaAddress(wallet ?? '')) { issues.push({ row: i + 1, message: 'Invalid wallet address' }); return; }
    if (!Number.isFinite(amount) || amount <= 0) { issues.push({ row: i + 1, message: 'Amount must be a positive number' }); return; }
    recipients.push({ wallet, amount, label: label || undefined });
  });
  if (recipients.length > MAX_RECIPIENTS) issues.push({ row: 0, message: 'One-Payment Multi-Send supports at most ' + MAX_RECIPIENTS + ' recipients' });
  return { recipients, issues };
}

export function round(n: number, d = 9): number { const p = 10 ** d; return Math.round(n * p) / p; }

/** Split an amount into n randomized-but-deterministic tranches that sum exactly to the amount. */
export function splitTranches(amount: number, n: number, seed = 42): number[] {
  if (!Number.isInteger(n) || n < MIN_TRANCHES || n > MAX_TRANCHES) throw new Error('Tranches must be an integer between ' + MIN_TRANCHES + ' and ' + MAX_TRANCHES);
  if (!(amount > 0)) throw new Error('Amount must be positive');
  let s = seed >>> 0;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return 0.5 + s / 2 ** 32; }; // 0.5..1.5
  const w = Array.from({ length: n }, rnd);
  const total = w.reduce((a, b) => a + b, 0);
  const lamports = Math.round(amount * 1e9);
  const parts = w.map((x) => Math.floor((x / total) * lamports));
  parts[n - 1] += lamports - parts.reduce((a, b) => a + b, 0);
  return parts.map((p) => p / 1e9);
}

export interface FeeEstimate { amount: number; percentFee: number; integratorRevenue: number; hopFees: number; netToRecipients: number; hops: number }
export function estimateFees(amount: number, hops: number, legs = 1): FeeEstimate {
  if (hops < MIN_HOPS || hops > MAX_HOPS) throw new Error('Hops out of range (3-10) [MH_013]');
  const percentFee = amount * PERCENT_FEE;
  const hopFees = hops * legs * PER_HOP_FEE_SOL;
  const net = amount - percentFee - hopFees;
  if (net <= 0) throw new Error('Amount does not cover the fee [MH_016]');
  return { amount, percentFee: round(percentFee), integratorRevenue: round(percentFee * INTEGRATOR_SHARE), hopFees: round(hopFees), netToRecipients: round(net), hops };
}

/** Qualifying volume per campaign rules = collected percent fees / 0.0025. */
export function qualifyingVolume(collectedPercentFeesUsd: number): number { return round(collectedPercentFeesUsd / 0.0025, 2); }
export function integratorRevenueForVolume(volumeUsd: number): number { return round(volumeUsd * PERCENT_FEE * INTEGRATOR_SHARE, 2); }

export function idempotencyKey(): string { return globalThis.crypto.randomUUID(); }
