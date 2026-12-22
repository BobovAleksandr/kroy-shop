import { useState, type FormEvent, type ReactNode } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ClipboardList, CreditCard, Home, ShoppingBag, SquarePen, Trash2 } from 'lucide-react';
import { byId, colorName, imgSm, photo, rub, productUrl } from '../data';
import { useStore, type Address } from '../store';
import { Button, Check, Field, Modal, Qty } from '../ui';

function Summary({ children }: { children?: ReactNode }) {
  const s = useStore();
  const [code, setCode] = useState(s.promo);
  const [msg, setMsg] = useState('');
  const t = s.totals;
  return <aside className="summary">
    <div className="row"><b>Сумма</b><b>{rub(t.subtotal)}</b></div><hr />
    <form onSubmit={(e) => { e.preventDefault(); setMsg(s.applyPromo(code) ? 'Промокод применён' : 'Такого промокода нет'); }}>
      <label htmlFor="promo">Промокод</label><div className="promo"><input id="promo" value={code} onChange={(e) => setCode(e.target.value)} placeholder="КРОЙ10" /><button>Применить</button></div><small role="status">{msg}</small></form>
    {t.discount > 0 && <div className="row"><span>Скидка</span><span>−{rub(t.discount)}</span></div>}
    <div className="row"><span>Доставка</span><span>{t.delivery ? rub(t.delivery) : 'Бесплатно'}</span></div><hr />
    <div className="row"><b>Итого</b><b>{rub(t.total)}</b></div>{children}
  </aside>;
}
const Empty = () => <div className="wrap page"><h1>Корзина пуста</h1><p>Добавьте товары, чтобы оформить заказ.</p><Link className="btn dark" to="/catalog">Перейти в каталог</Link></div>;

export function Cart() {
  const s = useStore();
  if (!s.cart.length) return <Empty />;
  return <div className="wrap page"><h1>Корзина</h1><div className="check-grid">
    <table className="cart"><thead><tr><th>Товар</th><th>Цена</th><th>Количество</th><th>Сумма</th><th><span className="sr">Удалить</span></th></tr></thead><tbody>
      {s.cart.map((l) => { const p = byId(l.id); return p && <tr key={`${l.id}${l.size}${l.color}`}>
        <td><div className="cell"><img src={imgSm(photo(p, l.color))} alt="" /><div><Link to={productUrl(p)} state={{ color: l.color }}><b>{p.title}</b></Link><span>Размер: {l.size}</span>{p.photos && <span>Цвет: {colorName(l.color)}</span>}</div></div></td>
        <td>{rub(p.price)}</td><td><Qty value={l.qty} onChange={(n) => s.setQty(l, n)} /></td><td>{rub(p.price * l.qty)}</td>
        <td><button className="del" aria-label={`Удалить: ${p.title}`} onClick={() => s.remove(l)}><Trash2 /></button></td></tr>; })}
    </tbody></table>
    <Summary><Link className="btn dark" to="/checkout/address">Оформить заказ</Link></Summary></div></div>;
}

const Steps = ({ n }: { n: number }) => <ol className="steps">{([[Home, 'Адрес'], [CreditCard, 'Оплата'], [ClipboardList, 'Проверка']] as const).map(([I, t], i) => <li key={t} className={i <= n ? 'on' : ''} aria-current={i === n ? 'step' : undefined}><i><I /></i>{t}</li>)}</ol>;
const Shell = ({ title, step, children, extra }: { title: string; step: number; children: ReactNode; extra?: ReactNode }) => <div className="wrap page"><h1>{title}</h1><div className="check-grid"><div><Steps n={step} /><p className="notice">Магазин демонстрационный: заказ не приедет, деньги не спишутся. Вводите вымышленные данные, они останутся только в вашем браузере.</p>{children}</div><Summary>{extra}</Summary></div></div>;

export function AddressForm({ initial, onSave, onCancel }: { initial?: Address; onSave: (a: Address, main: boolean) => void; onCancel?: () => void }) {
  const f = (k: string, d: FormData) => String(d.get(k)).trim();
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const d = new FormData(e.currentTarget);
    onSave({ id: initial?.id ?? Date.now(), name: f('name', d), phone: f('phone', d), street: f('street', d), city: f('city', d), zip: f('zip', d), region: f('region', d) }, d.has('main'));
    e.currentTarget.reset();
  };
  return <form className="form" onSubmit={submit}><h3>{initial ? 'Изменить адрес' : 'Новый адрес'}</h3>
    <Field label="Имя и фамилия" name="name" required defaultValue={initial?.name} placeholder="Введите имя" autoComplete="name" />
    <Field label="Телефон" name="phone" type="tel" required defaultValue={initial?.phone} placeholder="+7" autoComplete="tel" />
    <Field label="Улица, дом, квартира" name="street" required defaultValue={initial?.street} autoComplete="street-address" />
    <Field label="Город" name="city" required defaultValue={initial?.city} autoComplete="address-level2" />
    <Field label="Индекс" name="zip" required inputMode="numeric" pattern="[0-9]{6}" title="6 цифр" defaultValue={initial?.zip} placeholder="6 цифр" autoComplete="postal-code" />
    <Field label="Регион" name="region" required defaultValue={initial?.region} autoComplete="address-level1" />
    <Check name="main">Сделать основным адресом</Check>
    <div className="btns">{onCancel && <Button variant="soft" onClick={onCancel}>Отмена</Button>}<Button type="submit">{initial ? 'Сохранить' : 'Добавить адрес'}</Button></div></form>;
}

export function AddressStep() {
  const s = useStore(), nav = useNavigate();
  const [edit, setEdit] = useState<Address>();
  if (!s.cart.length) return <Empty />;
  const chosen = s.addresses.find((a) => a.id === s.addressId);
  return <Shell title="Адрес доставки" step={0}>
    <h3>Выберите адрес</h3><p>Доставим по выбранному адресу. Можно изменить его или добавить новый ниже.</p>
    <div className="addr-grid">{s.addresses.map((a) => <div className="addr" key={a.id}><Check checked={a.id === s.addressId} onChange={() => s.setAddressId(a.id)}><b>{a.name}</b></Check><p>{a.city}, {a.street}</p>
      <div className="btns"><Button variant="soft" onClick={() => setEdit(a)}><SquarePen /> Изменить</Button><Button variant="danger" onClick={() => s.setAddresses((l) => l.filter((x) => x.id !== a.id))}><Trash2 /> Удалить</Button></div></div>)}</div>
    <Button className="wide" disabled={!chosen} onClick={() => nav('/checkout/payment')}>Доставить сюда</Button><hr />
    <AddressForm onSave={(a) => { s.setAddresses((l) => [...l, a]); s.setAddressId(a.id); }} />
    {edit && <Modal title="Изменить адрес" onClose={() => setEdit(undefined)}><AddressForm initial={edit} onCancel={() => setEdit(undefined)} onSave={(a, main) => { s.setAddresses((l) => l.map((x) => x.id === a.id ? a : x)); if (main) s.setAddressId(a.id); setEdit(undefined); }} /></Modal>}
  </Shell>;
}

/** Номер и CVV нигде не сохраняются: остаются только тип карты и последние 4 цифры. */
export function CardForm({ onAdd }: { onAdd: (type: string, last4: string) => void }) {
  const [err, setErr] = useState('');
  return <form className="form card-form" autoComplete="off" onSubmit={(e) => {
    e.preventDefault(); const n = String(new FormData(e.currentTarget).get('n')).replace(/\s/g, '');
    if (!/^\d{16}$/.test(n)) return setErr('В номере карты должно быть 16 цифр.');
    setErr(''); onAdd(n[0] === '2' ? 'МИР' : n[0] === '4' ? 'VISA' : n[0] === '5' ? 'Mastercard' : 'Карта', n.slice(-4)); e.currentTarget.reset();
  }}>
    <p className="notice">Это демо без платёжного сервиса. Не вводите данные настоящей карты.</p>
    <Field label="Номер карты" name="n" required inputMode="numeric" maxLength={19} placeholder="0000 0000 0000 0000" />
    <Field label="Имя на карте" name="h" required placeholder="IVAN IVANOV" />
    <Field className="half" label="Срок действия" name="e" required pattern="(0[1-9]|1[0-2])/[0-9]{2}" title="ММ/ГГ" placeholder="ММ/ГГ" /><Field className="half" label="CVV" name="c" required type="password" inputMode="numeric" pattern="[0-9]{3}" title="3 цифры" placeholder="•••" />
    <p role="alert">{err}</p><Button type="submit" className="wide">Добавить карту</Button></form>;
}

export function PaymentStep() {
  const s = useStore(), nav = useNavigate();
  const [adding, setAdding] = useState(!s.cards.length);
  if (!s.cart.length) return <Empty />;
  if (!s.addresses.some((a) => a.id === s.addressId)) return <Navigate to="/checkout/address" replace />;
  const opts = [...s.cards.map((c) => `${c.type} •••• ${c.last4}`), 'СБП', 'Картой или наличными при получении'];
  return <Shell title="Способ оплаты" step={1}><h3>Выберите способ оплаты</h3>
    <div className="pay">{opts.map((o) => <label key={o}><input type="radio" name="pay" checked={s.payment === o} onChange={() => s.setPayment(o)} /><b>{o}</b></label>)}</div>
    {adding ? <CardForm onAdd={(type, last4) => { s.setCards((c) => [...c, { id: Date.now(), type, last4 }]); s.setPayment(`${type} •••• ${last4}`); setAdding(false); }} /> : <Button variant="line" className="wide" onClick={() => setAdding(true)}>Новая карта</Button>}
    <hr /><Button className="wide" disabled={!opts.includes(s.payment)} onClick={() => nav('/checkout/review')}>Продолжить</Button>
  </Shell>;
}

export function ReviewStep() {
  const s = useStore(), nav = useNavigate();
  const [done, setDone] = useState(false);
  const a = s.addresses.find((x) => x.id === s.addressId);
  if (done) return <div className="wrap page"><h1>Проверка заказа</h1><Modal center title="Заказ оформлен" onClose={() => nav('/')}><span className="halo"><i><ShoppingBag /></i></span><h3>Заказ оформлен</h3><p>Магазин демонстрационный, поэтому деньги не списаны и посылки не будет. Посмотреть заказ можно в профиле.</p>
    <Button onClick={() => nav('/profile/orders')}>Посмотреть заказ</Button><Button variant="line" onClick={() => nav('/')}>На главную</Button></Modal></div>;
  if (!s.cart.length) return <Empty />;
  if (!a) return <Navigate to="/checkout/address" replace />;
  if (!s.payment) return <Navigate to="/checkout/payment" replace />;
  const eta = new Date(Date.now() + 5 * 864e5).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
  return <Shell title="Проверка заказа" step={2} extra={<Button onClick={() => { s.placeOrder(); setDone(true); }}>Оформить заказ</Button>}>
    <h3>Ожидаемая доставка: {eta}</h3>
    {s.cart.map((l) => { const p = byId(l.id); return p && <div className="cell line-b" key={`${l.id}${l.size}${l.color}`}><img src={imgSm(photo(p, l.color))} alt="" /><div><b>{p.title}</b><span>{l.qty} × {rub(p.price)}</span><span>Размер: {l.size}</span>{p.photos && <span>Цвет: {colorName(l.color)}</span>}</div></div>; })}
    <h3>Адрес доставки</h3><div className="row line-b"><div><b>{a.name}</b><p>{a.city}, {a.street}</p></div><Link className="btn soft sq" aria-label="Изменить адрес" to="/checkout/address"><SquarePen /></Link></div>
    <h3>Способ оплаты</h3><div className="row line-b"><b>{s.payment}</b><Link className="btn soft sq" aria-label="Изменить оплату" to="/checkout/payment"><SquarePen /></Link></div>
  </Shell>;
}
