import { useEffect, useState, type FormEvent } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronDown, Heart, Mail, MapPin, Menu, Phone, Search, ShoppingBag, Trash2, X } from 'lucide-react';
import { BRAND } from './brand';
import { byId, catUrl, colorName, imgSm, photo, plural, rub, productUrl } from './data';
import { useStore } from './store';
import { Button, Logo } from './ui';

const cat = (c: string, q = '') => catUrl(c) + (q ? `?q=${encodeURIComponent(q)}` : '');
const MEGA: [string, [string, string][]][] = [
  ['Мужчинам', [['Все товары', cat('Мужчинам')], ['Футболки', cat('Мужчинам', 'футболка')], ['Рубашки', cat('Мужчинам', 'рубашка')], ['Верхняя одежда', cat('Мужчинам', 'верхняя')], ['Худи', cat('Мужчинам', 'худи')]]],
  ['Женщинам', [['Все товары', cat('Женщинам')], ['Платья', cat('Женщинам', 'платье')], ['Джинсы', cat('Джинсы')], ['Юбки и брюки', cat('Юбки и брюки')], ['Жакеты', cat('Женщинам', 'жакет')]]],
  ['Обувь', [['Вся обувь', cat('Обувь')], ['Кеды', cat('Обувь', 'кеды')], ['Ботинки', cat('Обувь', 'ботинки')], ['Туфли', cat('Обувь', 'туфли')], ['Босоножки', cat('Обувь', 'босоножки')]]],
  ['Детям', [['Все товары', cat('Детям')], ['Верхняя одежда', cat('Детям', 'верхняя')], ['Платья', cat('Детям', 'платье')], ['Обувь', cat('Детям', 'обувь')]]],
  ['Аксессуары', [['Все аксессуары', cat('Аксессуары')], ['Сумки и рюкзаки', cat('Сумки')], ['Очки', cat('Аксессуары', 'очки')], ['Часы', cat('Аксессуары', 'часы')]]],
];

function Header() {
  const s = useStore();
  const nav = useNavigate();
  const loc = useLocation();
  const [open, setOpen] = useState<'' | 'shop' | 'cart' | 'search' | 'menu'>('');
  const toggle = (k: typeof open) => setOpen((o) => (o === k ? '' : k));
  useEffect(() => setOpen(''), [loc]);
  useEffect(() => {
    const f = (e: KeyboardEvent) => e.key === 'Escape' && setOpen('');
    addEventListener('keydown', f);
    return () => removeEventListener('keydown', f);
  }, []);
  const find = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    nav(`/catalog?q=${encodeURIComponent(String(new FormData(e.currentTarget).get('q')).trim())}`);
  };
  return (
    <header className="header">
      <div className="header-in">
        <Logo />
        <nav className={open === 'menu' ? 'nav open' : 'nav'} aria-label="Основное меню">
          <NavLink to="/" end>Главная</NavLink>
          <button aria-expanded={open === 'shop'} onClick={() => toggle('shop')}>Магазин <ChevronDown /></button>
          <Link className="only-mobile" to="/catalog">Каталог</Link>
          <NavLink to="/look">Собери образ</NavLink>
          <NavLink to="/about">О нас</NavLink><NavLink to="/blog">Блог</NavLink><NavLink to="/contacts">Контакты</NavLink>
        </nav>
        <div className="tools">
          <button aria-label="Поиск" aria-expanded={open === 'search'} onClick={() => toggle('search')}><Search /></button>
          <Link to="/profile/wishlist" aria-label="Избранное"><Heart /></Link>
          <button aria-label={`Корзина, товаров: ${s.totals.count}`} aria-expanded={open === 'cart'} onClick={() => toggle('cart')}><ShoppingBag />{s.totals.count > 0 && <i>{s.totals.count}</i>}</button>
          <Link className="btn dark login" to={s.logged ? '/profile' : '/login'}>{s.logged ? 'Профиль' : 'Войти'}</Link>
          <button className="burger" aria-label="Меню" aria-expanded={open === 'menu'} onClick={() => toggle('menu')}>{open === 'menu' ? <X /> : <Menu />}</button>
        </div>
        {/* меню всегда в разметке, чтобы поисковики видели ссылки на категории */}
        <div className="mega" hidden={open !== 'shop'}>{MEGA.map(([h, l]) => <div key={h}><b>{h}</b>{l.map(([t, to]) => <Link key={t} to={to}>{t}</Link>)}</div>)}</div>
        {open === 'search' && <form className="search-pop" role="search" onSubmit={find}><Search /><input autoFocus name="q" aria-label="Поиск по каталогу" placeholder="Например, платье" /><Button type="submit">Найти</Button></form>}
        {open === 'cart' && <div className="minicart">
          {s.cart.length ? <>
            <p>В корзине {s.totals.count} {plural(s.totals.count, 'товар', 'товара', 'товаров')}</p>
            <div className="mini-list">{s.cart.map((l) => { const p = byId(l.id); return p && (
              <div className="mini" key={`${l.id}${l.size}${l.color}`}>
                <img src={imgSm(photo(p, l.color))} alt="" /><div><Link to={productUrl(p)} state={{ color: l.color }}>{p.title}</Link><b>{l.qty} × {rub(p.price)}</b><span>Размер: {l.size}</span>{p.photos && <span>Цвет: {colorName(l.color)}</span>}</div>
                <button className="del" aria-label={`Удалить: ${p.title}`} onClick={() => s.remove(l)}><Trash2 /></button>
              </div>); })}</div>
            <div className="row"><b>Сумма</b><b>{rub(s.totals.subtotal)}</b></div>
            <Link className="btn line" to="/cart">Открыть корзину</Link><Link className="btn dark" to="/checkout/address">Оформить заказ</Link>
          </> : <><p>В корзине пока пусто</p><Link className="btn dark" to="/catalog">Перейти в каталог</Link></>}
        </div>}
      </div>
      {open && open !== 'menu' && <div className="shade" onClick={() => setOpen('')} />}
    </header>
  );
}

function Footer() {
  const [done, setDone] = useState(false);
  return (
    <footer className="footer"><div className="wrap">
      <div className="foot-grid">
        <div className="foot-contacts"><Logo />
          <span><Phone />{BRAND.phone}</span><span><Mail />{BRAND.email}</span><span><MapPin />{BRAND.address}</span></div>
        <nav aria-label="Информация"><b>Информация</b><Link to="/profile">Мой профиль</Link><Link to="/look">Собери образ</Link><Link to="/blog">Блог</Link><Link to="/contacts">Контакты</Link><Link to="/cart">Корзина</Link><Link to="/profile/wishlist">Избранное</Link><Link to="/careers">Вакансии</Link></nav>
        <nav aria-label="Сервис"><b>Сервис</b><Link to="/delivery">Доставка и оплата</Link><Link to="/returns">Обмен и возврат</Link><Link to="/sizes">Таблица размеров</Link><Link to="/faq">Вопросы и ответы</Link><Link to="/privacy">Конфиденциальность</Link><Link to="/terms">Условия продажи</Link></nav>
        <div><b>Подписка</b><p>Оставьте почту, чтобы первыми узнавать о новых коллекциях.</p>
          {done ? <p role="status">Готово. Это демо, адрес никуда не отправлен.</p>
            : <form className="subscribe" onSubmit={(e) => { e.preventDefault(); setDone(true); }}><Mail /><input type="email" required aria-label="Ваша почта" placeholder="Ваша почта" /><button aria-label="Подписаться"><ArrowRight /></button></form>}
        </div>
      </div>
      <div className="foot-bottom"><span className="pays"><i>МИР</i><i>VISA</i><i>MC</i><i>СБП</i></span><span>© {new Date().getFullYear()} {BRAND.name}. Все права защищены</span><span className="pays-spacer" /></div>
      <p className="demo">Демонстрационный магазин, проект для портфолио. Заказы не доставляются, деньги не списываются.</p>
    </div></footer>
  );
}

export function Layout() {
  return <><Header /><main><Outlet /></main><Footer /></>;
}
/** Новая страница открывается сверху. Фильтры каталога передают state.keep и прокрутку не сбрасывают. */
export function ScrollTop() {
  const { pathname, state } = useLocation();
  useEffect(() => { if (!(state as { keep?: boolean } | null)?.keep) scrollTo(0, 0); }, [pathname]);
  return null;
}
