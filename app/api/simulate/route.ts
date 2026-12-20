import { ok, bad } from '@/lib/http';
import { Connection, PublicKey, SystemProgram, Transaction } from '@solana/web3.js';
import { isValidSolanaAddress } from '@/lib/multihopper';
export async function POST(req: Request) {
  try {
    const b = await req.json();
    if (!isValidSolanaAddress(b.from) || !isValidSolanaAddress(b.to)) throw new Error('Invalid wallet address [MH_011]');
    const lamports = Math.round(Number(b.amount) * 1e9);
    const tx = new Transaction().add(SystemProgram.transfer({ fromPubkey: new PublicKey(b.from), toPubkey: new PublicKey(b.to), lamports }));
    const rpc = process.env.SOLANA_RPC_URL;
    if (!rpc || b.offline) {
      tx.feePayer = new PublicKey(b.from); tx.recentBlockhash = '11111111111111111111111111111111';
      return ok({ mode: 'sandbox', instructions: tx.instructions.length, lamports, estimatedFeeLamports: 5000 });
    }
    const conn = new Connection(rpc, 'confirmed');
    tx.feePayer = new PublicKey(b.from);
    tx.recentBlockhash = (await conn.getLatestBlockhash()).blockhash;
    const sim = await conn.simulateTransaction(tx);
    return ok({ mode: 'rpc', err: sim.value.err, logs: sim.value.logs, unitsConsumed: sim.value.unitsConsumed });
  } catch (e) { return bad(e); }
}
