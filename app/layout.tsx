import './globals.css';
import type { Metadata } from 'next';
import { Providers } from '@/components/Providers';
export const metadata: Metadata = { title: 'HopStream — MultiHopper payouts on Solana', description: 'Bulk Multi-Send payouts, discreet tranched transfers, route templates and signed webhooks on Solana via MultiHopper.' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body className="min-h-screen antialiased"><Providers>{children}</Providers></body></html>);
}
