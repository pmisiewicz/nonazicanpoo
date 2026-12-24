import type { GadgetId } from './art';

export interface Save {
  day: number;
  bank: number;
  caught: number;
  gadgets: GadgetId[];
  /** dzień, w którym ancymon udaje Edka; -1 = wcale */
  fakeEdek?: number;
}
const KEY = 'nncp-save';

// localStorage bywa zablokowany: wtedy gra działa, tylko nic nie pamięta
function get(k: string): string | null {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
}
function set(k: string, v: string | null): void {
  try {
    if (v === null) localStorage.removeItem(k);
    else localStorage.setItem(k, v);
  } catch {
    // patrz wyżej
  }
}

export function load(): Save | null {
  try {
    const s = JSON.parse(get(KEY) ?? 'null') as Save | null;
    return s && Number.isInteger(s.day) && s.day > 0 && s.day < 7 && Array.isArray(s.gadgets) ? s : null;
  } catch {
    return null;
  }
}
export const store = (s: Save) => set(KEY, JSON.stringify(s));
export const clear = () => set(KEY, null);
export const unlock = () => set('nncp-won', '1');
export const unlocked = () => get('nncp-won') === '1';
export const best = () => Number(get('nncp-best') ?? 0) || 0;
export function record(n: number): number {
  const b = Math.max(best(), n);
  set('nncp-best', String(b));
  return b;
}
