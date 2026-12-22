import { useMemo, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ChevronDown, ChevronRight, LayoutGrid, List, SlidersHorizontal } from 'lucide-react';
import { CAT_INFO, CATS, catUrl, COLORS, KINDS, parseCatalog, PER, PRODUCTS, rub, SIZES, WHO, type Product } from '../data';
import { Button, Check, Features, ProductCard } from '../ui';
import { Info } from './Info';

const MAX = 10000;
const Group = ({ title, children }: { title: string; children: ReactNode }) => <details open className="group"><summary>{title}<ChevronDown /></summary>{children}</details>;

export function Catalog() {
  const where = parseCatalog(useParams()['*'] ?? '');
  return where ? <View cat={where.cat} pageNo={where.page} /> : <Info />;
}

/** Адрес каталога. Одна категория живёт в пути (/catalog/women), остальные фильтры – в параметрах. */
function urlOf(params: URLSearchParams, page = 1) {
  const n = new URLSearchParams(params), cats = n.getAll('cat');
  let base = '/catalog';
  if (cats.length === 1 && cats[0] in CAT_INFO) { base = catUrl(cats[0]); n.delete('cat'); }
  return base + (page > 1 ? `/page/${page}` : '') + (n.toString() && `?${n}`);
}

function View({ cat, pageNo }: { cat?: string; pageNo: number }) {
  const [sp] = useSearchParams(), nav = useNavigate(), { pathname } = useLocation();
  const all = new URLSearchParams(sp);
  if (cat && !all.getAll('cat').includes(cat)) all.append('cat', cat);
  const [list, setList] = useState(false);
  const [filters, setFilters] = useState(false);
  const cats = all.getAll('cat'), colors = sp.getAll('color'), sizes = sp.getAll('size');
  const q = sp.get('q') ?? '', sort = sp.get('sort') ?? 'new';
  const num = (k: string, d: number) => { const n = Number(sp.get(k) ?? d); return Number.isFinite(n) ? Math.min(MAX, Math.max(0, n)) : d; };
  const min = num('min', 0), max = num('max', MAX);

  const edit = (f: (n: URLSearchParams) => void) => { const n = new URLSearchParams(all); f(n); nav(urlOf(n), { replace: true, state: { keep: true } }); };
  const toggle = (k: string, v: string) => edit((n) => { const a = n.getAll(k); n.delete(k); (a.includes(v) ? a.filter((x) => x !== v) : [...a, v]).forEach((x) => n.append(k, x)); });

  /** Внутри одной группы достаточно любого совпадения, между группами должны совпасть все: «Мужчинам» + «Обувь» – только мужская обувь. */
  const any = (picked: string[], has: string[]) => !picked.length || picked.some((x) => has.includes(x));
  const who = cats.filter((c) => WHO.includes(c)), kinds = cats.filter((c) => !WHO.includes(c));
  const fits = (p: Product, skip?: 'color' | 'size') =>
    any(who, p.cats) && any(kinds, p.cats) && (skip === 'color' || any(colors, p.colors)) && (skip === 'size' || any(sizes, p.sizes)) &&
    p.price >= min && p.price <= max && `${p.title} ${p.brand} ${p.cats.join(' ')}`.toLowerCase().includes(q.toLowerCase());
  const found = useMemo(() => PRODUCTS.filter((p) => fits(p)).sort((a, b) => sort === 'cheap' ? a.price - b.price : sort === 'dear' ? b.price - a.price : b.id - a.id), [sp, pathname]);

  const pages = Math.max(1, Math.ceil(found.length / PER));
  const page = Math.min(pages, pageNo);
  const info = CAT_INFO[cats.length === 1 && cats[0] in CAT_INFO ? cats[0] : ''];
  const count = (f: (p: Product) => boolean) => PRODUCTS.filter(f).length;

  /** Только размеры, которые есть у подходящих товаров. Отмеченные остаются на виду, чтобы их можно было снять. */
  const sizeRows = SIZES.map(([t, zs]) => [t, zs.map((z) => [z, count((p) => p.sizes.includes(z) && fits(p, 'size'))] as const).filter(([z, n]) => n || sizes.includes(z))] as const).filter(([, r]) => r.length);

  return <>
    <div className="wrap catalog">
      <nav className="crumbs" aria-label="Навигация"><Link to="/">Главная</Link><ChevronRight />{info.slug ? <><Link to="/catalog">Каталог</Link><ChevronRight /><span>{info.h1}</span></> : <span>Каталог</span>}</nav>
      <header className="cat-head"><h1>{q ? `Поиск: ${q}` : info.h1}{page > 1 && <span className="muted">, страница {page}</span>}</h1>{page === 1 && !q && <p>{info.text}</p>}
        {pathname === '/catalog' && <nav className="chips" aria-label="Категории">{CATS.map((c) => <Link key={c} to={catUrl(c)}>{CAT_INFO[c].h1}</Link>)}</nav>}</header>
      <Button variant="line" className="filters-btn" aria-expanded={filters} onClick={() => setFilters(!filters)}><SlidersHorizontal /> Фильтры</Button>
      <aside className={filters ? 'open' : ''} aria-label="Фильтры">
        <Group title="Для кого">{WHO.map((c) => <Check key={c} checked={cats.includes(c)} onChange={() => toggle('cat', c)}>{c}</Check>)}</Group>
        <Group title="Категории">{KINDS.map((c) => <Check key={c} checked={cats.includes(c)} onChange={() => toggle('cat', c)}>{c}</Check>)}</Group>
        <Group title="Цена"><p>{rub(min)} – {rub(max)}</p><div className="range" style={{ '--a': `${min / MAX * 100}%`, '--b': `${max / MAX * 100}%` } as React.CSSProperties}>
          <input type="range" aria-label="Цена от" min={0} max={MAX} step={500} value={min} onChange={(e) => edit((n) => n.set('min', String(Math.min(+e.target.value, max - 500))))} />
          <input type="range" aria-label="Цена до" min={0} max={MAX} step={500} value={max} onChange={(e) => edit((n) => n.set('max', String(Math.max(+e.target.value, min + 500))))} /></div></Group>
        <Group title="Цвет">{Object.entries(COLORS).filter(([k]) => count((p) => p.colors.includes(k))).map(([k, c]) => <label className="swatch" key={k}><input type="checkbox" checked={colors.includes(k)} onChange={() => toggle('color', k)} style={{ background: c.hex }} />{c.name}<i>({count((p) => p.colors.includes(k) && fits(p, 'color'))})</i></label>)}</Group>
        <Group title="Размер">{sizeRows.length ? sizeRows.map(([t, rows]) => <fieldset className="sizes" key={t}><legend>{t}</legend>{rows.map(([z, n]) => <div className="size-row" key={z}><Check checked={sizes.includes(z)} onChange={() => toggle('size', z)}>{z}</Check><i>({n})</i></div>)}</fieldset>) : <p>Для этих товаров размер выбирать не нужно.</p>}</Group>
      </aside>
      <section aria-label="Товары">
        <div className="bar">
          <button aria-label="Сеткой" aria-pressed={!list} onClick={() => setList(false)}><LayoutGrid /></button><button aria-label="Списком" aria-pressed={list} onClick={() => setList(true)}><List /></button>
          <span role="status">{found.length ? `Показано ${(page - 1) * PER + 1}–${Math.min(page * PER, found.length)} из ${found.length}` : 'Ничего не найдено'}{q && ` по запросу «${q}»`}</span>
          <label className="sort"><span className="sr">Сортировка</span><select value={sort} onChange={(e) => edit((n) => n.set('sort', e.target.value))}><option value="new">Сначала новые</option><option value="cheap">Сначала дешевле</option><option value="dear">Сначала дороже</option></select></label>
        </div>
        {found.length ? <div className={list ? 'grid3 as-list' : 'grid3'}>{found.slice((page - 1) * PER, page * PER).map((p, i) => <ProductCard key={p.id} p={p} color={colors.find((c) => p.colors.includes(c))} eager={i < 3} />)}</div>
          : <div className="empty"><p>По этим условиям товаров нет.</p><Button onClick={() => nav('/catalog')}>Сбросить фильтры</Button></div>}
        {pages > 1 && <nav className="pages" aria-label="Страницы">
          {page > 1 ? <Link className="step" aria-label="Предыдущая" to={urlOf(all, page - 1)}><ArrowLeft /></Link> : <button aria-label="Предыдущая" disabled><ArrowLeft /></button>}
          {Array.from({ length: pages }, (_, i) => <Link className="num" key={i} aria-label={`Страница ${i + 1} из ${pages}`} aria-current={page === i + 1 ? 'page' : undefined} to={urlOf(all, i + 1)}>{i + 1}</Link>)}
          {page < pages ? <Link className="step" aria-label="Следующая" to={urlOf(all, page + 1)}><ArrowRight /></Link> : <button aria-label="Следующая" disabled><ArrowRight /></button>}</nav>}
      </section>
    </div>
    <Features />
  </>;
}
