import { NextResponse } from 'next/server';
export const ok = (data: unknown) => NextResponse.json(data);
export const bad = (e: unknown, status = 400) => NextResponse.json({ error: e instanceof Error ? e.message : String(e) }, { status });
