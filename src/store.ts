// DEMO STORAGE: everything lives in this browser's localStorage. A real store needs a backend.
import { useCallback, useSyncExternalStore } from 'react';
import { products as sampleProducts, reviews as sampleReviews, type Product } from './data';

export type Review = { id: number; name: string; title: string; body: string; published: boolean };
export type OrderStatus = 'Pending' | 'Shipped' | 'Delivered' | 'Cancelled';
export type Order = { id: string; customer: string; date: string; items: number; total: number; status: OrderStatus };
export type Subscriber = { email: string; date: string };

const defaults = {
  products: sampleProducts as Product[],
  reviews: sampleReviews.map((r, i): Review => ({ ...r, id: i + 1, published: true })),
  orders: [
    ['1008', 'Sample Customer H', '2026-12-29', 2, 80, 'Pending'], ['1007', 'Sample Customer G', '2026-12-28', 1, 40, 'Pending'],
    ['1006', 'Sample Customer F', '2026-12-27', 4, 160, 'Shipped'], ['1005', 'Sample Customer E', '2026-12-27', 1, 40, 'Shipped'],
    ['1004', 'Sample Customer D', '2026-12-26', 3, 120, 'Delivered'], ['1003', 'Sample Customer C', '2026-12-25', 2, 80, 'Delivered'],
    ['1002', 'Sample Customer B', '2026-12-24', 5, 200, 'Delivered'], ['1001', 'Sample Customer A', '2026-12-23', 1, 40, 'Cancelled'],
  ].map(([id, customer, date, items, total, status]) => ({ id, customer, date, items, total, status }) as Order),
  subscribers: [] as Subscriber[],
};
type Data = typeof defaults;

const cache: Partial<Data> = {};
const listeners = new Set<() => void>();
const key = (name: keyof Data) => `glamorify-demo:${name}`;

function read<K extends keyof Data>(name: K): Data[K] {
  if (!(name in cache)) {
    let value: unknown;
    try { value = JSON.parse(localStorage.getItem(key(name)) ?? 'null'); } catch { /* storage blocked or corrupt */ }
    cache[name] = (Array.isArray(value) ? value : defaults[name]) as Data[K];
  }
  return cache[name] as Data[K];
}

/** Returns false when the browser could not save (full or blocked); the change then lasts until reload. */
export function write<K extends keyof Data>(name: K, value: Data[K]): boolean {
  cache[name] = value;
  listeners.forEach((l) => l());
  try { localStorage.setItem(key(name), JSON.stringify(value)); return true; } catch { return false; }
}

export function resetDemo() {
  (Object.keys(defaults) as (keyof Data)[]).forEach((name) => {
    delete cache[name];
    try { localStorage.removeItem(key(name)); } catch { /* storage blocked */ }
  });
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

export function useStored<K extends keyof Data>(name: K) {
  const value = useSyncExternalStore(subscribe, () => read(name));
  const set = useCallback((next: Data[K]) => write(name, next), [name]);
  return [value, set] as const;
}

export function addSubscriber(email: string) {
  const list = read('subscribers');
  if (!list.some((s) => s.email.toLowerCase() === email.toLowerCase())) write('subscribers', [{ email, date: new Date().toISOString().slice(0, 10) }, ...list]);
}
