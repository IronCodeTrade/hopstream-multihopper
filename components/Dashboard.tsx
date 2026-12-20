'use client';
import { useState } from 'react';
import dynamic from 'next/dynamic';
import { useWallet } from '@solana/wallet-adapter-react';
const WalletMultiButton = dynamic(() => import('@solana/wallet-adapter-react-ui').then((m) => m.WalletMultiButton), { ssr: false });

const DEMO_SRC = '4Nd1mBQtrMJVYVfKf2PJy9NZUZdTAsp7D4xWLs4gDB4T';
const DEMO_CSV = 'wallet,amount,label\n9xQeWvG816bUx9EPjHmaT23yvVM2ZWbrrpZb9PusVFin,1.25,alice\nEPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v,0.75,bob';
const TABS = ['Multi-Send', 'Discreet', 'Templates', 'KPIs', 'Webhooks'] as const;

async function api(path: string, body?: unknown) {
  const r = await fetch(path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : undefined);
  return r.json();
}

export default function Dashboard() {
  const { publicKey } = useWallet();
  const [tab, setTab] = useState<(typeof TABS)[number]>('Multi-Send');
  const [csv, setCsv] = useState(DEMO_CSV);
  const [hops, setHops] = useState(3);
  const [amount, setAmount] = useState(2);
  const [tranches, setTranches] = useState(4);
  const [mode, setMode] = useState('self');
  const [dest, setDest] = useState('9xQeWvG816bUx9EPjHmaT23yvVM2ZWbrrpZb9PusVFin');
  const [out, setOut] = useState<unknown>(null);
  const src = publicKey?.toBase58() ?? DEMO_SRC;
  const input = 'w-full rounded bg-slate-900 border border-slate-700 p-2 text-sm';
  const btn = 'rounded bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-sm font-semibold';
  return (
    <main className="mx-auto max-w-5xl p-6">
      <header className="flex items-center justify-between mb-6">
        <div><h1 className="text-3xl font-bold">HopStream</h1><p className="text-slate-400 text-sm">Routed Solana payouts powered by MultiHopper</p></div>
        <WalletMultiButton />
      </header>
      <p className="mb-4 text-xs text-slate-500">Source wallet: {src}{publicKey ? '' : ' (demo — connect a wallet)'}</p>
      <nav className="flex gap-2 mb-4">{TABS.map((t) => (<button key={t} onClick={() => { setTab(t); setOut(null); }} className={'px-3 py-1 rounded text-sm ' + (t === tab ? 'bg-indigo-600' : 'bg-slate-800')}>{t}</button>))}</nav>
      <section className="space-y-3 rounded-lg border border-slate-800 p-4">
        {tab === 'Multi-Send' && (<>
          <label className="text-sm">Recipients CSV (wallet,amount,label — up to 255)</label>
          <textarea className={input + ' h-32 font-mono'} value={csv} onChange={(e) => setCsv(e.target.value)} />
          <label className="text-sm">Hops (3–10)</label><input type="number" min={3} max={10} className={input} value={hops} onChange={(e) => setHops(+e.target.value)} />
          <button className={btn} onClick={async () => setOut(await api('/api/multisend', { source: src, csv, hops }))}>Prepare Multi-Send</button>
        </>)}
        {tab === 'Discreet' && (<>
          <label className="text-sm">Destination</label><input className={input} value={dest} onChange={(e) => setDest(e.target.value)} />
          <label className="text-sm">Amount (SOL)</label><input type="number" className={input} value={amount} onChange={(e) => setAmount(+e.target.value)} />
          <label className="text-sm">Tranches (2–32)</label><input type="number" min={2} max={32} className={input} value={tranches} onChange={(e) => setTranches(+e.target.value)} />
          <label className="text-sm">Delivery mode</label>
          <select className={input} value={mode} onChange={(e) => setMode(e.target.value)}><option value="self">Self wallet</option><option value="exchange">Exchange deposit</option><option value="custody">Custody</option></select>
          <button className={btn} onClick={async () => setOut(await api('/api/discreet', { source: src, destination: dest, amount, tranches, hops: 5, mode }))}>Plan discreet transfer</button>
        </>)}
        {tab === 'Templates' && (<div className="flex gap-2">
          <button className={btn} onClick={async () => setOut(await api('/api/route-templates'))}>Route templates</button>
          <button className={btn} onClick={async () => setOut(await api('/api/hop-library'))}>Hop library</button>
        </div>)}
        {tab === 'KPIs' && (<button className={btn} onClick={async () => setOut(await api('/api/kpis'))}>Load revenue KPIs</button>)}
        {tab === 'Webhooks' && (<p className="text-sm text-slate-400">POST signed events to <code>/api/webhooks</code> with headers <code>x-hopstream-timestamp</code> and <code>x-hopstream-signature</code> = HMAC-SHA256(secret, timestamp + &quot;.&quot; + body).</p>)}
        {out !== null && (<pre className="mt-3 max-h-96 overflow-auto rounded bg-black/50 p-3 text-xs">{JSON.stringify(out, null, 2)}</pre>)}
      </section>
      <footer className="mt-6 text-xs text-slate-500">Sandbox Mode is active when no MULTIHOPPER_API_KEY is configured. Routing reduces simple linkage; it does not guarantee anonymity. MIT licensed.</footer>
    </main>
  );
}
