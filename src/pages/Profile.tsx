import { useState, type FormEvent } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Bell, CreditCard, Heart, Lock, LogOut, MapPin, Package, PackageCheck, Phone, Plus, Search, Settings as Gear, SquarePen, Trash2, UserRound } from 'lucide-react';
import { byId, img, colorName, imgSm, photo, PRODUCTS, rub, productUrl } from '../data';
import { useStore, type Address } from '../store';
import { Button, Field, Modal, ProductCard } from '../ui';
import { useActiveInView } from '../useActiveInView';
import { AddressForm, CardForm } from './Checkout';

const MENU = [['', UserRound, 'Личные данные'], ['orders', Package, 'Мои заказы'], ['wishlist', Heart, 'Избранное'], ['addresses', MapPin, 'Адреса'], ['cards', CreditCard, 'Сохранённые карты'], ['notifications', Bell, 'Уведомления'], ['settings', Gear, 'Настройки']] as const;
export function ProfileLayout() {
  const s = useStore();
  const menu = useActiveInView();
  return <div className="wrap page"><h1>Мой профиль</h1><div className="profile"><nav ref={menu} className="side" aria-label="Профиль"><div className="who"><img src={img('avatar')} alt="" /><div>Привет 👋<b>{s.user.first} {s.user.last}</b></div></div>
    {MENU.map(([to, I, t]) => <NavLink key={t} end to={`/profile${to && `/${to}`}`}><I />{t}</NavLink>)}{s.logged && <Link to="/login" onClick={() => s.setLogged(false)}><LogOut />Выйти</Link>}</nav><section><Outlet /></section></div></div>;
}
export function Personal() {
  const s = useStore();
  const [edit, setEdit] = useState(false);
  const save = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const d = new FormData(e.currentTarget); const g = (k: string) => String(d.get(k)).trim(); s.setUser({ first: g('first'), last: g('last'), phone: g('phone'), email: g('email'), address: g('address') }); setEdit(false); };
  const u = s.user;
  return <form className="form two" key={String(edit)} onSubmit={save}><div className="row full"><img className="ava" src={img('avatar')} alt="" />{!edit && <Button onClick={() => setEdit(true)}><SquarePen /> Изменить</Button>}</div>
    <Field label="Имя" name="first" required readOnly={!edit} defaultValue={u.first} /><Field label="Фамилия" name="last" required readOnly={!edit} defaultValue={u.last} /><Field label="Телефон" name="phone" type="tel" readOnly={!edit} defaultValue={u.phone} /><Field label="Электронная почта" name="email" type="email" required readOnly={!edit} defaultValue={u.email} /><Field className="full" label="Адрес" name="address" readOnly={!edit} defaultValue={u.address} />
    {edit && <div className="btns full"><Button variant="soft" onClick={() => setEdit(false)}>Отмена</Button><Button type="submit">Сохранить</Button></div>}</form>;
}
const STATUS = { delivered: ['Доставлен', 'green', 'Заказ доставлен'], process: ['В обработке', 'amber', 'Заказ собирается'], cancelled: ['Отменён', 'pink', 'Заказ отменён'] } as const;
export function Orders() {
  const s = useStore();
  const [q, setQ] = useState('');
  const [st, setSt] = useState('');
  const list = s.orders.filter((o) => (!st || o.status === st) && byId(o.line.id)?.title.toLowerCase().includes(q.toLowerCase()));
  return <><div className="order-tools"><label className="find"><Search /><input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Поиск по заказам" placeholder="Поиск" /></label><select aria-label="Статус" value={st} onChange={(e) => setSt(e.target.value)}><option value="">Все заказы</option>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v[0]}</option>)}</select></div>
    {!list.length && <p>Заказов не найдено.</p>}
    {list.map((o) => { const p = byId(o.line.id); if (!p) return null; const [t, c, d] = STATUS[o.status]; return <article className="order line-b" key={o.id}><div className="cell"><img src={imgSm(photo(p, o.line.color))} alt="" /><div><b>{p.title}</b><span>Размер: {o.line.size}</span>{p.photos && <span>Цвет: {colorName(o.line.color)}</span>}<span>Количество: {o.line.qty}</span></div></div><b>{rub(p.price * o.line.qty)}</b>
      <div className="order-btns"><Link className="btn line" to={productUrl(p)} state={{ color: o.line.color }}>К товару</Link>{o.status === 'process' && <Button variant="coral" onClick={() => s.setOrders((l) => l.map((x) => x.id === o.id ? { ...x, status: 'cancelled' } : x))}>Отменить</Button>}</div><p><span className={`tag ${c}`}>{t}</span> {d}</p></article>; })}</>;
}
export function Wishlist() {
  const s = useStore();
  const list = PRODUCTS.filter((p) => s.wish.includes(p.id));
  return list.length ? <div className="grid3">{list.map((p) => <ProductCard key={p.id} p={p} wishMode />)}</div> : <div className="empty"><p>В избранном пока пусто.</p><Link className="btn dark" to="/catalog">Перейти в каталог</Link></div>;
}
export function Addresses() {
  const s = useStore();
  const [m, setM] = useState<Address | 'new'>();
  return <><Button className="wide" onClick={() => setM('new')}><Plus /> Добавить адрес</Button>
    {s.addresses.map((a) => <div className="row line-b" key={a.id}><div className="stack"><b>{a.name}</b><span>{a.city}, {a.street}</span><span className="ic"><Phone /> {a.phone}</span></div><div className="stack"><Button variant="soft" onClick={() => setM(a)}><SquarePen /> Изменить</Button><Button variant="danger" onClick={() => s.setAddresses((l) => l.filter((x) => x.id !== a.id))}><Trash2 /> Удалить</Button></div></div>)}
    {m && <Modal title="Адрес" onClose={() => setM(undefined)}><AddressForm initial={m === 'new' ? undefined : m} onCancel={() => setM(undefined)} onSave={(a, main) => { s.setAddresses((l) => m === 'new' ? [...l, a] : l.map((x) => x.id === a.id ? a : x)); if (main) s.setAddressId(a.id); setM(undefined); }} /></Modal>}</>;
}
export function Cards() {
  const s = useStore();
  const [m, setM] = useState(false);
  return <><Button className="wide" onClick={() => setM(true)}><Plus /> Добавить карту</Button>
    {s.cards.map((c) => <div className="row line-b" key={c.id}><div className="cell"><span className="card-type">{c.type}</span><div><b>{c.type}</b><span>•••• •••• •••• {c.last4}</span></div></div><Button variant="danger" onClick={() => s.setCards((l) => l.filter((x) => x.id !== c.id))}><Trash2 /> Удалить</Button></div>)}
    {m && <Modal title="Новая карта" onClose={() => setM(false)}><h3>Новая карта</h3><CardForm onAdd={(type, last4) => { s.setCards((l) => [...l, { id: Date.now(), type, last4 }]); setM(false); }} /></Modal>}</>;
}
export const Notifications = () => <>{([[UserRound, 'Профиль обновлён', 'Вы изменили фото профиля', 'Только что'], [Package, 'Заказ оформлен', 'Мы получили ваш новый заказ', '11:16'], [PackageCheck, 'Заказ доставлен', 'Ваш заказ успешно доставлен', '09:00'], [Heart, 'Спасибо за отзыв', '«Отличная вещь, рекомендую»', 'Вчера'], [Lock, 'Пароль изменён', 'Пароль успешно обновлён', 'Вчера']] as const)
  .map(([I, t, d, w]) => <div className="row line-b" key={t}><div className="cell"><span className="n-ic"><I /></span><div><b>{t}</b><span className="muted">{d}</span></div></div><span className="muted">{w}</span></div>)}</>;
export function Settings() {
  const s = useStore();
  return <>{[['twofa', 'Двухфакторная защита', 'Код из письма при каждом входе'], ['push', 'Push-уведомления', 'Получать уведомления на телефон'], ['desktop', 'Уведомления в браузере', 'Показывать уведомления на компьютере'], ['email', 'Письма', 'Получать уведомления на почту']].map(([k, t, d]) => <label className="row line-b" key={k}><span className="stack"><b>{t}</b><span className="muted">{d}</span></span><input className="switch" type="checkbox" role="switch" checked={!!s.settings[k]} onChange={(e) => s.setSettings((x) => ({ ...x, [k]: e.target.checked }))} /></label>)}</>;
}
