import { useEffect, useId, useRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { CircleDollarSign, CreditCard, Eye, Headphones, Heart, Minus, Package, Plus, Star, Trash2 } from 'lucide-react';
import { BRAND } from './brand';
import { imgSm, photo, rub, type Product, productUrl } from './data';
import { FREE_FROM, useStore, type Line } from './store';

export const Logo = () => (
  <Link to="/" className="logo" aria-label={`${BRAND.name}, на главную`}>
    <svg viewBox="0 0 30 32" aria-hidden="true"><path d="M0 0h8v32H0zM11 16 27 0v11l-5 5 5 5v11z" fill="currentColor" /></svg>
    {BRAND.name}
  </Link>
);

export const Button = ({ variant = 'dark', className = '', ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'dark' | 'line' | 'soft' | 'danger' | 'coral' }) => (
  <button type="button" {...p} className={`btn ${variant} ${className}`} />
);

export function Field({ label, className = '', ...p }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  const id = useId();
  return <div className={`field ${className}`}><label htmlFor={id}>{label}</label><input id={id} {...p} /></div>;
}

export const Check = ({ children, ...p }: InputHTMLAttributes<HTMLInputElement>) => (
  <label className="check"><input type="checkbox" {...p} /><span>{children}</span></label>
);

export const Stars = ({ n }: { n: number }) => (
  <span className="stars" role="img" aria-label={`Оценка ${n} из 5`}>{[1, 2, 3, 4, 5].map((i) => <Star key={i} className={i <= n ? 'on' : ''} />)}</span>
);

export const Qty = ({ value, onChange }: { value: number; onChange: (n: number) => void }) => (
  <div className="qty">
    <button type="button" aria-label="Меньше" disabled={value <= 1} onClick={() => onChange(value - 1)}><Minus /></button>
    <span aria-live="polite">{value}</span>
    <button type="button" aria-label="Больше" disabled={value >= 99} onClick={() => onChange(value + 1)}><Plus /></button>
  </div>
);

export function Modal({ title, onClose, children, center }: { title: string; onClose: () => void; children: ReactNode; center?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal(); }, []);
  return (
    <dialog ref={ref} aria-label={title} className={center ? 'modal center' : 'modal'}
      onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      <div className="modal-in">{children}</div>
    </dialog>
  );
}

export const defaultLine = (p: Product, color = p.colors[0]): Line => ({ id: p.id, size: p.sizes[0], color, qty: 1 });

export function ProductCard({ p, wishMode, eager, color }: { p: Product; wishMode?: boolean; eager?: boolean; color?: string }) {
  const s = useStore();
  const liked = s.wish.includes(p.id);
  const state = color ? { color } : undefined;
  return (
    <article className="card">
      <div className="tile">
        <Link to={productUrl(p)} state={state} tabIndex={-1} aria-hidden="true"><img src={imgSm(photo(p, color))} alt={`${p.title}, ${p.brand}`} loading={eager ? 'eager' : 'lazy'} width="520" height="654" /></Link>
        <div className="tile-actions">
          {wishMode
            ? <button className="round red" aria-label={`Убрать «${p.title}» из избранного`} onClick={() => s.toggleWish(p.id)}><Trash2 /></button>
            : <>
              <button className={`round ${liked ? 'liked' : ''}`} aria-pressed={liked} aria-label={`В избранное: ${p.title}`} onClick={() => s.toggleWish(p.id)}><Heart /></button>
              <Link className="round" to={productUrl(p)} state={state} aria-label={`Открыть: ${p.title}`}><Eye /></Link>
            </>}
        </div>
        <button className="tile-cart" onClick={() => { s.add(defaultLine(p, color)); if (wishMode) s.toggleWish(p.id); }}>В корзину</button>
      </div>
      <div className="card-text">
        <b>{p.brand}</b>
        <Link to={productUrl(p)} state={state}>{p.title}</Link>
        <p className="card-about">{p.about}</p>
        <Price p={p} />
      </div>
    </article>
  );
}
export const Price = ({ p }: { p: Product }) => <span className="price">{rub(p.price)} <s>{rub(p.old)}</s></span>;

export const Features = () => (
  <section className="wrap features" aria-label="Преимущества">
    {([[Package, 'Бесплатная доставка', `При заказе от ${rub(FREE_FROM)}`], [CircleDollarSign, 'Гарантия возврата', '30 дней на обмен'], [Headphones, 'Поддержка онлайн', '24 часа, 7 дней в неделю'], [CreditCard, 'Удобная оплата', 'Картой, через СБП или при получении']] as const)
      .map(([I, t, d]) => <div key={t}><I /><b>{t}</b><span>{d}</span></div>)}
  </section>
);
