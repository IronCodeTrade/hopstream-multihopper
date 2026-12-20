export interface RouteTemplate { id: string; name: string; hops: number; arrivalSec: number; createdAt: string }
const store = new Map<string, RouteTemplate>([
  ['rt_payroll', { id: 'rt_payroll', name: 'Payroll (5 hops, 10 min)', hops: 5, arrivalSec: 600, createdAt: '2026-12-20T00:00:00.000Z' }],
  ['rt_launch', { id: 'rt_launch', name: 'Launch distribution (3 hops)', hops: 3, arrivalSec: 60, createdAt: '2026-12-20T00:00:00.000Z' }],
]);
export const MAX_TEMPLATES = 100;
export function listTemplates() { return [...store.values()]; }
export function addTemplate(t: { name: string; hops: number; arrivalSec: number }): RouteTemplate {
  if (!t.name) throw new Error('Name required');
  if ([...store.values()].some((x) => x.name === t.name)) throw new Error('MH_022: template name exists');
  if (store.size >= MAX_TEMPLATES) throw new Error('MH_023: template limit reached');
  if (t.hops < 3 || t.hops > 10) throw new Error('MH_013: hops out of range');
  const rt = { id: 'rt_' + (store.size + 1) + '_' + Date.now().toString(36), createdAt: new Date().toISOString(), ...t };
  store.set(rt.id, rt);
  return rt;
}
