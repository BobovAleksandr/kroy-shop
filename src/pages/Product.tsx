import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router-dom';
import { ChevronRight, Heart, Maximize2, Shirt, Star } from 'lucide-react';
import { CAT_INFO, catUrl, COLORS, img, imgSm, photo, photos, plural, productBySlug, PRODUCTS, productUrl, REVIEWS, type Product } from '../data';
import { lookWith } from '../look';
import { useStore } from '../store';
import { useSwipe } from '../useSwipe';
import { Viewer } from '../Viewer';
import { Button, Features, Field, Price, ProductCard, Qty, Stars } from '../ui';

export function ProductPage() {
  const { id = '' } = useParams(), p = productBySlug(id);
  const state = useLocation().state as { color?: string } | null;
  if (!p) return <div className="wrap page"><h1>Товар не найден</h1><Link className="btn dark" to="/catalog">Перейти в каталог</Link></div>;
  if (productUrl(p) !== `/product/${id}`) return <Navigate to={productUrl(p)} replace state={state} />;
  return <View key={`${p.id}${state?.color ?? ''}`} p={p} from={state?.color} />;
}

function View({ p, from }: { p: Product; from?: string }) {
  const s = useStore();
  const [color, setColor] = useState(from && p.colors.includes(from) ? from : p.colors[0]);
  const all = photos(p, color), real = all.length > 1;
  const [size, setSize] = useState(p.sizes[0]);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [tab, setTab] = useState<'about' | 'info' | 'reviews'>('about');
  const [shot, setShot] = useState(0);
  const pic = all[real ? shot : 0], view = (i: number) => real ? undefined : `shot${i}`; // снимок один – показываем его крупные планы
  const [full, setFull] = useState(false);
  const swipe = useSwipe((d) => { const n = real ? all.length : 4; setShot((i) => (i + d + n) % n); });
  const look = lookWith(p, color), name = `${p.title}, ${p.brand}, цвет: ${COLORS[color].name.toLowerCase()}`;
  const [stars, setStars] = useState(0);
  const [note, setNote] = useState('');
  const reviews = [...s.reviews.filter((r) => r.productId === p.id).map((r) => ({ ...r, title: '' })), ...REVIEWS];
  const avg = reviews.reduce((a, r) => a + r.stars, 0) / reviews.length;
  const liked = s.wish.includes(p.id);
  const related = [...PRODUCTS.filter((x) => x.id !== p.id && x.cats.some((c) => p.cats.includes(c))), ...PRODUCTS.filter((x) => x.id !== p.id && !x.cats.some((c) => p.cats.includes(c)))].slice(0, 4);
  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!stars) return setNote('Поставьте оценку от 1 до 5.');
    const d = new FormData(e.currentTarget);
    s.setReviews((r) => [{ productId: p.id, name: String(d.get('name')), stars, text: String(d.get('text')), date: new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }) }, ...r]);
    e.currentTarget.reset(); setStars(0); setNote('Спасибо, отзыв добавлен.');
  };
  return <>
    <div className="wrap">
      <nav className="crumbs" aria-label="Навигация"><Link to="/">Главная</Link><ChevronRight /><Link to="/catalog">Каталог</Link><ChevronRight /><Link to={catUrl(p.cats[0])}>{CAT_INFO[p.cats[0]].h1}</Link><ChevronRight /><span>{p.title}</span></nav>
      <div className="product">
        <div className="gallery"><button type="button" className={`big ${view(shot) ?? ''}`} aria-label={`Открыть на весь экран: ${name}`} onClick={() => setFull(true)} {...swipe}><img src={img(pic)} srcSet={`${imgSm(pic)} 800w, ${img(pic)} 1900w`} sizes="(max-width: 700px) 160vw, 1110px" alt={`${name}${shot ? `, фото ${shot + 1}` : ''}`} width="1900" height="2390" {...{ fetchpriority: 'high' }} /><span className="round big-zoom"><Maximize2 /></span></button>
          <div className="thumbs">{(real ? all : [pic, pic, pic, pic]).map((n, i) => <button key={i} className={view(i)} aria-label={`Фото ${i + 1}`} aria-pressed={shot === i} onPointerEnter={() => { if (real) new Image().src = img(n); }} onClick={() => setShot(i)}><img src={imgSm(n)} alt="" /></button>)}</div></div>
        <div className="buy">
          <div className="row"><h1>{p.brand} <span className="p-title">{p.title}</span></h1><span className="tag green">В наличии</span></div>
          <div className="rating"><Stars n={Math.round(avg)} /> {avg.toFixed(1).replace('.', ',')} ({reviews.length} {plural(reviews.length, 'отзыв', 'отзыва', 'отзывов')})</div>
          <Price p={p} />
          <p>{p.about}</p>
          <b>Цвет: {COLORS[color].name.toLowerCase()}</b>
          <div className="opts">{p.colors.map((c) => <button key={c} className="color" style={{ background: COLORS[c].hex }} aria-label={COLORS[c].name} aria-pressed={color === c} onPointerEnter={() => { new Image().src = img(photo(p, c)); }} onClick={() => { setColor(c); setShot(0); }} />)}</div>
          <div className="row"><b>Размер</b><Link className="u" to="/sizes">Таблица размеров</Link></div>
          <div className="opts">{p.sizes.map((z) => <button key={z} className="size" aria-pressed={size === z} onClick={() => setSize(z)}>{z}</button>)}</div>
          <div className="buy-row"><Qty value={qty} onChange={setQty} /><Button onClick={() => { s.add({ id: p.id, size, color, qty }); setAdded(true); }}>В корзину</Button>
            <button className="like" aria-label="В избранное" aria-pressed={liked} onClick={() => s.toggleWish(p.id)}><Heart /></button></div>
          {look && <Link className="btn soft look-link" to={look.to} state={{ lock: look.slot }}><Shirt /> Собрать образ с этой вещью</Link>}
          <p role="status">{added && <>Товар в корзине. <Link className="u" to="/cart">Перейти к оформлению</Link></>}</p>
        </div>
      </div>
      <div className="tabs" role="tablist">{([['about', 'Описание'], ['info', 'Характеристики'], ['reviews', 'Отзывы']] as const).map(([k, t]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>{t}</button>)}</div>
      <div className="tab" role="tabpanel">
        {tab === 'about' && <><p>{p.about}</p><p>Если сомневаетесь в размере, напишите нам: поможем подобрать. Вещь, которая не подошла, можно обменять в течение 30 дней.</p></>}
        {tab === 'info' && <dl><dt>Цвет</dt><dd>{p.colors.map((c) => COLORS[c].name).join(', ')}</dd><dt>Размер</dt><dd>{p.sizes.join(', ')}</dd><dt>Категория</dt><dd>{p.cats.join(', ')}</dd></dl>}
        {tab === 'reviews' && <><h3>Отзывы покупателей</h3>
          {reviews.map((r, i) => <article className="review" key={i}><header><span className="ini">{r.name[0]}</span><div>{r.name}<Stars n={r.stars} /></div></header>{r.title && <b>{r.title}</b>}<p>{r.text}</p><small>{r.date}</small></article>)}
          <form className="form" onSubmit={send}><h3>Оставить отзыв</h3><div><span>Ваша оценка</span><div className="rate">{[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} aria-label={`Оценка ${n}`} aria-pressed={stars === n} className={n <= stars ? 'on' : ''} onClick={() => setStars(n)}><Star /></button>)}</div></div>
            <Field label="Имя" name="name" required placeholder="Введите имя" /><div className="field"><label htmlFor="rv">Отзыв</label><textarea id="rv" name="text" required rows={4} placeholder="Расскажите о покупке" /></div>
            <p role="status">{note}</p><Button type="submit">Отправить</Button></form></>}
      </div>
      <section className="sect"><h2>Похожие товары</h2><div className="grid4">{related.map((x) => <ProductCard key={x.id} p={x} />)}</div></section>
    </div>
    {full && <Viewer photos={all} start={real ? shot : 0} alt={name} onClose={(i) => { setFull(false); if (real) setShot(i); }} />}
    <Features />
  </>;
}
