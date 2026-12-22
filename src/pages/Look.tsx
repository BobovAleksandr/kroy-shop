import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ChevronRight, Link2, Lock, LockOpen, Plus, Shuffle, X } from 'lucide-react';
import { colorName, imgSm, photo, plural, productUrl, rub, type Product } from '../data';
import { colorHint, lookUrl, options, readLook, same, shuffle, SLOTS, slotsFor, startLook, type Look, type Pick, type Slot, type Who } from '../look';
import { DELIVERY, FREE_FROM, useStore } from '../store';
import { Button, Features } from '../ui';
import { useSwipe } from '../useSwipe';

const WHO: [Who, string][] = [['women', 'Женский'], ['men', 'Мужской']];
/** Размер по умолчанию – самый ходовой, а не первый в списке. */
const usual = (p: Product, who: Who) => [who === 'men' ? '42' : '38', 'M', '100 см'].find((z) => p.sizes.includes(z)) ?? p.sizes[0];

function Tile({ slot, pick, all, locked, onPick, onLock }: { slot: Slot; pick?: Pick; all: Pick[]; locked: boolean; onPick: (x?: Pick) => void; onLock: () => void }) {
  const at = all.findIndex((x) => same(x, pick)), name = SLOTS[slot].toLowerCase();
  const go = (d: 1 | -1) => { if (pick && all.length > 1) onPick(all[(at + d + all.length) % all.length]); };
  const swipe = useSwipe(go);
  if (!pick) return <button className={`look-tile look-empty a-${slot}`} onClick={() => onPick(all[0])}><Plus /><span>{SLOTS[slot]}</span></button>;
  return (
    <div className={`look-tile a-${slot}`} role="group" aria-label={SLOTS[slot]} {...swipe}>
      <Link to={productUrl(pick.p)} state={{ color: pick.color }}><img key={`${pick.p.id}${pick.color}`} src={imgSm(photo(pick.p, pick.color))} alt={`${pick.p.title}, цвет: ${colorName(pick.color)}`} width="800" height="1006" draggable={false} /></Link>
      <span className="look-name">{SLOTS[slot]}</span>
      <div className="look-top">
        <button className="round" aria-label={`Убрать: ${name}`} title="Убрать" onClick={() => onPick()}><X /></button>
        <button className="round" aria-label={`Закрепить: ${name}`} title={locked ? 'Открепить' : 'Закрепить: не менять при подборе'} aria-pressed={locked} onClick={onLock}>{locked ? <Lock /> : <LockOpen />}</button>
      </div>
      {all.length > 1 && <div className="look-nav">
        <button className="round" aria-label={`Предыдущий вариант: ${name}`} onClick={() => go(-1)}><ArrowLeft /></button><span>{at + 1} / {all.length}</span>
        <button className="round" aria-label={`Следующий вариант: ${name}`} onClick={() => go(1)}><ArrowRight /></button></div>}
    </div>
  );
}

export function LookPage() {
  const s = useStore(), nav = useNavigate(), [sp] = useSearchParams();
  const from = (useLocation().state as { lock?: Slot } | null)?.lock;
  const { who, look } = readLook(sp);
  // Если на доске нет ни платья, ни верха с низом, помним последний выбор
  const [mode, setDress] = useState(!!look.dress), dress = !!look.dress || (mode && !look.top && !look.bottom);
  const [locked, setLocked] = useState<Slot[]>(from ? [from] : []);
  const [sizes, setSizes] = useState<Record<number, string>>({});
  const [note, setNote] = useState<'' | 'cart' | 'link' | 'nolink'>('');

  const save = (l: Look, w = who) => { setNote(''); nav(lookUrl(w, l), { replace: true, state: { keep: true } }); };
  const put = (k: Slot, x?: Pick) => { const n = { ...look }; if (x) n[k] = x; else { delete n[k]; setLocked((a) => a.filter((y) => y !== k)); } save(n); };
  const setMode = (on: boolean) => {
    if (on === dress) return;
    const { top, bottom, dress: d, ...rest } = look, start = startLook(who);
    setDress(on); setLocked((a) => a.filter((k) => k in rest));
    save(on ? { ...rest, dress: options('dress', who)[0] } : { ...rest, top: start.top, bottom: start.bottom });
  };
  const setWho = (w: Who) => { if (w === who) return; setDress(false); setLocked([]); save(startLook(w), w); };

  const slots = slotsFor(dress), items = slots.flatMap((k) => look[k] ? [{ k, ...look[k] }] : []);
  const sizeOf = (p: Product) => sizes[p.id] ?? usual(p, who);
  const total = items.reduce((a, x) => a + x.p.price, 0), old = items.reduce((a, x) => a + x.p.old, 0), hint = colorHint(look);
  const buy = () => { items.forEach(({ p, color }) => s.add({ id: p.id, color, size: sizeOf(p), qty: 1 })); setNote('cart'); };
  const share = async () => { try { await navigator.clipboard.writeText(location.origin + import.meta.env.BASE_URL + lookUrl(who, look).slice(1)); setNote('link'); } catch { setNote('nolink'); } };

  return <>
    <div className="wrap look">
      <nav className="crumbs" aria-label="Навигация"><Link to="/">Главная</Link><ChevronRight /><span>Собери образ</span></nav>
      <header className="look-head"><h1>Собери образ</h1><p>Листайте вещи, пока не сложится. Понравившуюся закрепите замком и подберите к ней остальное.</p></header>
      <div className="look-tools">
        <div className="seg" role="group" aria-label="Чей образ">{WHO.map(([w, t]) => <button key={w} aria-pressed={who === w} onClick={() => setWho(w)}>{t}</button>)}</div>
        {who === 'women' && <div className="seg" role="group" aria-label="Основа образа"><button aria-pressed={!dress} onClick={() => setMode(false)}>Верх и низ</button><button aria-pressed={dress} onClick={() => setMode(true)}>Платье</button></div>}
        <Button variant="line" disabled={!items.some((x) => !locked.includes(x.k))} onClick={() => save(shuffle(who, look, locked))}><Shuffle /> Подобрать другой</Button>
      </div>
      <div className={dress ? 'board with-dress' : 'board'}>
        {slots.map((k) => <Tile key={k} slot={k} pick={look[k]} all={options(k, who)} locked={locked.includes(k)} onPick={(x) => put(k, x)} onLock={() => setLocked((a) => a.includes(k) ? a.filter((y) => y !== k) : [...a, k])} />)}
      </div>
      <section className="look-sum" aria-label="Состав образа">
        <h2>{items.length ? `${items.length} ${plural(items.length, 'вещь', 'вещи', 'вещей')} в образе` : 'Образ пока пуст'}</h2>
        {items.length ? <>
          <ul>{items.map(({ k, p, color }) => <li key={k}>
            <Link to={productUrl(p)} state={{ color }}>{p.title}</Link><b>{rub(p.price)}</b>
            <span className="muted">{colorName(color)}</span>
            {p.sizes.length > 1 ? <select aria-label={`Размер: ${p.title}`} value={sizeOf(p)} onChange={(e) => { setNote(''); setSizes((z) => ({ ...z, [p.id]: e.target.value })); }}>{p.sizes.map((z) => <option key={z}>{z}</option>)}</select> : <span className="muted">один размер</span>}
          </li>)}</ul>
          {hint && <p className="look-hint">{hint}</p>}
          <div className="row look-total"><b>Весь образ</b><span className="price"><s>{rub(old)}</s> <b>{rub(total)}</b></span></div>
          <p className="muted">{total >= FREE_FROM ? 'Доставка бесплатная.' : `Доставка ${rub(DELIVERY)}. До бесплатной не хватает ${rub(FREE_FROM - total)}.`}</p>
          <Button onClick={buy}>Весь образ в корзину</Button>
          <Button variant="soft" onClick={share}><Link2 /> Скопировать ссылку на образ</Button>
        </> : <><p>Добавьте вещи на доску слева или начните с готового образа.</p><Button onClick={() => { setDress(false); save(startLook(who)); }}>Вернуть готовый образ</Button></>}
        <p role="status">{note === 'cart' ? <>Образ в корзине. <Link className="u" to="/cart">Перейти к оформлению</Link></> : note === 'link' ? 'Ссылка скопирована.' : note === 'nolink' ? 'Не получилось скопировать. Возьмите ссылку из адресной строки.' : ''}</p>
      </section>
    </div>
    <Features />
  </>;
}
