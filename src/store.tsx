import { createContext, useContext, useEffect, useMemo, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react';
import { byId } from './data';

export type Line = { id: number; size: string; color: string; qty: number };
export type Address = { id: number; name: string; phone: string; street: string; city: string; zip: string; region: string };
export type Card = { id: number; type: string; last4: string };
export type Order = { id: number; line: Line; status: 'delivered' | 'process' | 'cancelled' };
export type Review = { productId: number; name: string; stars: number; text: string; date: string };
export type User = { first: string; last: string; phone: string; email: string; address: string };

function useStored<T>(key: string, initial: T): [T, Dispatch<SetStateAction<T>>] {
  const [v, set] = useState<T>(() => {
    try {
      const raw = localStorage.getItem('shop:' + key);
      return raw ? (JSON.parse(raw) as T) : initial;
    } catch { return initial; }
  });
  useEffect(() => {
    try { localStorage.setItem('shop:' + key, JSON.stringify(v)); } catch { /* хранилище недоступно: живём без сохранения */ }
  }, [key, v]);
  return [v, set];
}

export const FREE_FROM = 15000;
export const DELIVERY = 490;
const PROMO: Record<string, number> = { КРОЙ10: 0.1 };
const same = (a: Line, b: Line) => a.id === b.id && a.size === b.size && a.color === b.color;

function useStoreValue() {
  const [cart, setCart] = useStored<Line[]>('cart', []);
  const [wish, setWish] = useStored<number[]>('wish', [1, 2, 3]);
  const [logged, setLogged] = useStored('logged', false);
  const [user, setUser] = useStored<User>('user', { first: 'Роман', last: 'Лисов', phone: '+7 (000) 000-00-01', email: 'roman@example.com', address: 'Москва, улица Садовая, 12, кв. 8' });
  const [addresses, setAddresses] = useStored<Address[]>('addresses', [
    { id: 1, name: 'Роман Лисов', phone: '+7 (000) 000-00-01', street: 'улица Садовая, 12, кв. 8', city: 'Москва', zip: '000000', region: 'Москва' },
    { id: 2, name: 'Иван Вилков', phone: '+7 (000) 000-00-02', street: 'улица Лесная, 5, кв. 31', city: 'Казань', zip: '000000', region: 'Республика Татарстан' },
  ]);
  const [cards, setCards] = useStored<Card[]>('cards', [{ id: 1, type: 'МИР', last4: '0001' }, { id: 2, type: 'VISA', last4: '0002' }]);
  const [orders, setOrders] = useStored<Order[]>('orders', [
    { id: 1, line: { id: 7, size: '104', color: 'pink', qty: 1 }, status: 'delivered' },
    { id: 2, line: { id: 1, size: 'Один размер', color: 'brown', qty: 1 }, status: 'process' },
    { id: 3, line: { id: 5, size: 'M', color: 'blue', qty: 1 }, status: 'process' },
  ]);
  const [reviews, setReviews] = useStored<Review[]>('reviews', []);
  const [settings, setSettings] = useStored<Record<string, boolean>>('settings', { twofa: true, push: true, desktop: true, email: true });
  const [promo, setPromo] = useStored('promo', '');
  const [addressId, setAddressId] = useStored('addressId', 1);
  const [payment, setPayment] = useStored('payment', '');

  const totals = useMemo(() => {
    const subtotal = cart.reduce((s, l) => s + (byId(l.id)?.price ?? 0) * l.qty, 0);
    const discount = Math.round(subtotal * (PROMO[promo] ?? 0));
    const delivery = !subtotal || subtotal - discount >= FREE_FROM ? 0 : DELIVERY;
    return { subtotal, discount, delivery, total: subtotal - discount + delivery, count: cart.reduce((s, l) => s + l.qty, 0) };
  }, [cart, promo]);

  return {
    cart, wish, logged, user, addresses, cards, orders, reviews, settings, promo, addressId, payment, totals,
    setLogged, setUser, setAddresses, setCards, setOrders, setReviews, setSettings, setAddressId, setPayment,
    add: (l: Line) => setCart((c) => c.some((x) => same(x, l)) ? c.map((x) => same(x, l) ? { ...x, qty: Math.min(99, x.qty + l.qty) } : x) : [...c, l]),
    setQty: (l: Line, qty: number) => setCart((c) => c.map((x) => same(x, l) ? { ...x, qty: Math.max(1, Math.min(99, qty)) } : x)),
    remove: (l: Line) => setCart((c) => c.filter((x) => !same(x, l))),
    toggleWish: (id: number) => setWish((w) => w.includes(id) ? w.filter((x) => x !== id) : [...w, id]),
    applyPromo: (raw: string) => { const c = raw.trim().toUpperCase(); const ok = c in PROMO; setPromo(ok ? c : ''); return ok; },
    placeOrder: () => {
      setOrders((o) => [...cart.map((line, i) => ({ id: Date.now() + i, line, status: 'process' as const })), ...o]);
      setCart([]); setPromo(''); setPayment('');
    },
  };
}

const Ctx = createContext<ReturnType<typeof useStoreValue> | null>(null);
export const StoreProvider = ({ children }: { children: ReactNode }) => <Ctx.Provider value={useStoreValue()}>{children}</Ctx.Provider>;
export const useStore = () => {
  const s = useContext(Ctx);
  if (!s) throw new Error('StoreProvider не найден');
  return s;
};
