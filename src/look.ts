/** Правила «Собери образ»: какие вещи куда надеваются и какие цвета считаются спокойными. */
import { byId, colorName, PRODUCTS, type Product } from './data';

export type Who = 'women' | 'men';
export type Slot = 'top' | 'bottom' | 'dress' | 'outer' | 'shoes' | 'bag' | 'extra';
export type Pick = { p: Product; color: string };
export type Look = Partial<Record<Slot, Pick>>;

export const SLOTS: Record<Slot, string> = { top: 'Верх', bottom: 'Низ', dress: 'Платье', outer: 'Верхняя одежда', shoes: 'Обувь', bag: 'Сумка', extra: 'Аксессуар' };
const BY_CAT: [string, Slot][] = [['Платья', 'dress'], ['Верхняя одежда', 'outer'], ['Футболки и рубашки', 'top'], ['Джинсы', 'bottom'], ['Юбки и брюки', 'bottom'], ['Обувь', 'shoes'], ['Сумки', 'bag'], ['Аксессуары', 'extra']];
const WHO_CAT: Record<Who, string> = { women: 'Женщинам', men: 'Мужчинам' };
/** С чего начинается страница: номер товара и цвет. */
const START: Record<Who, Partial<Record<Slot, string>>> = {
  women: { top: '21-black', bottom: '8-blue', outer: '14-gray', shoes: '24-black', bag: '15-beige', extra: '32-brown' },
  men: { top: '17-white', bottom: '8-blue', outer: '10-brown', shoes: '20-brown', bag: '36-black', extra: '31-black' },
};

export const slotOf = (p: Product): Slot | undefined => p.cats.includes('Детям') ? undefined : BY_CAT.find(([c]) => p.cats.includes(c))?.[1];
/** Каждый цвет товара – отдельный вариант. */
export const options = (slot: Slot, who: Who): Pick[] => PRODUCTS.filter((p) => slotOf(p) === slot && p.cats.includes(WHO_CAT[who])).flatMap((p) => p.colors.map((color) => ({ p, color })));
export const slotsFor = (dress: boolean): Slot[] => dress ? ['dress', 'outer', 'shoes', 'bag', 'extra'] : ['top', 'outer', 'bag', 'bottom', 'shoes', 'extra'];
export const same = (a?: Pick, b?: Pick) => a?.p.id === b?.p.id && a?.color === b?.color;

const code = (x: Pick) => `${x.p.id}-${x.color}`;
function decode(s: string | null | undefined, slot: Slot, who: Who): Pick | undefined {
  const [id, color] = (s ?? '').split('-'), p = byId(Number(id));
  return p && slotOf(p) === slot && p.cats.includes(WHO_CAT[who]) ? { p, color: p.colors.includes(color) ? color : p.colors[0] } : undefined;
}

export function startLook(who: Who): Look {
  const l: Look = {};
  for (const [k, v] of Object.entries(START[who]) as [Slot, string][]) l[k] = decode(v, k, who);
  return l;
}
/** Весь образ живёт в адресе страницы: ссылкой можно поделиться, а «назад» ничего не теряет. */
export function readLook(sp: URLSearchParams): { who: Who; look: Look } {
  const who: Who = sp.get('who') === 'men' ? 'men' : 'women', keys = Object.keys(SLOTS) as Slot[];
  if (!keys.some((k) => sp.has(k))) return { who, look: sp.has('empty') ? {} : startLook(who) };
  const look: Look = {};
  for (const k of keys) { const x = decode(sp.get(k), k, who); if (x) look[k] = x; }
  if (look.dress) { delete look.top; delete look.bottom; }
  return { who, look };
}
export function lookUrl(who: Who, look: Look) {
  const n = new URLSearchParams({ who }), list = Object.entries(look).filter(([, v]) => v);
  for (const [k, v] of list) n.set(k, code(v));
  if (!list.length) n.set('empty', '1');
  return `/look?${n}`;
}
/** Образ вокруг одной вещи: остальное берём из стартового. */
export function lookWith(p: Product, color: string) {
  const slot = slotOf(p);
  if (!slot) return null;
  const who: Who = p.cats.includes('Женщинам') ? 'women' : 'men', look = { ...startLook(who), [slot]: { p, color } };
  if (slot === 'dress') { delete look.top; delete look.bottom; }
  return { slot, to: lookUrl(who, look) };
}

const CALM = ['black', 'white', 'gray', 'beige', 'brown', 'blue'];
const colorsOf = (l: Look) => [...new Set(Object.values(l).map((x) => x.color))];
export const bright = (l: Look) => colorsOf(l).filter((c) => !CALM.includes(c));
const join = (a: string[]) => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} и ${a[a.length - 1]}`;
export function colorHint(l: Look) {
  const b = bright(l).map(colorName), all = colorsOf(l).map(colorName);
  if (all.length < 2) return '';
  if (!b.length) return `Спокойная гамма: ${join(all)}.`;
  if (b.length === 1) return `Один яркий цвет, ${b[0]}, остальные его поддерживают.`;
  return `Ярких цветов несколько: ${join(b)}. Если хочется спокойнее, оставьте один.`;
}

/** Случайный образ: закреплённые и убранные места не трогаем, ярких цветов берём не больше одного. */
export function shuffle(who: Who, look: Look, locked: Slot[]): Look {
  let best = look, score = Infinity;
  for (let i = 0; i < 60 && score > 0; i++) {
    const next: Look = { ...look };
    let kept = 0;
    for (const k of Object.keys(look) as Slot[]) {
      const all = options(k, who);
      if (locked.includes(k) || all.length < 2) continue;
      next[k] = all[Math.floor(Math.random() * all.length)];
      if (same(next[k], look[k])) kept++;
    }
    const n = Math.max(0, bright(next).length - 1) * 10 + kept;
    if (n < score) { best = next; score = n; }
  }
  return best;
}
