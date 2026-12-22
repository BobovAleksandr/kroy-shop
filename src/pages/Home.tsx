import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Camera, Shirt } from 'lucide-react';
import { catUrl, img, imgSm, plural, PRODUCTS, TESTIMONIALS } from '../data';
import { Features, ProductCard, Stars } from '../ui';

const CATS = [['cat-casual', 'Повседневное', 'Мужчинам'], ['cat-western', 'Женское', 'Женщинам'], ['cat-ethnic', 'Платья', 'Платья'], ['cat-kids', 'Детское', 'Детям']];

function Slider({ title, className, children }: { title: string; className: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const sync = () => { const e = ref.current; if (e) setEdge({ start: e.scrollLeft < 5, end: e.scrollLeft + e.clientWidth > e.scrollWidth - 5 }); };
  useEffect(() => { sync(); addEventListener('resize', sync); return () => removeEventListener('resize', sync); }, []);
  const go = (d: number) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.8, behavior: 'smooth' });
  return <>
    <div className="head"><h2>{title}</h2><div className="arrows" hidden={edge.start && edge.end}>
      <button aria-label="Назад" disabled={edge.start} onClick={() => go(-1)}><ArrowLeft /></button><button aria-label="Вперёд" disabled={edge.end} onClick={() => go(1)}><ArrowRight /></button></div></div>
    <div ref={ref} onScroll={sync} className={`slider ${className}`}>{children}</div>
  </>;
}

/** Акция действует до конца текущего месяца. */
function Countdown() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);
  const left = Math.floor((+new Date(now.getFullYear(), now.getMonth() + 1, 1) - +now) / 1000);
  const parts: [number, string, string, string][] = [[Math.floor(left / 86400), 'день', 'дня', 'дней'], [Math.floor(left / 3600) % 24, 'час', 'часа', 'часов'], [Math.floor(left / 60) % 60, 'минута', 'минуты', 'минут'], [left % 60, 'секунда', 'секунды', 'секунд']];
  return <div className="count" role="timer">{parts.map(([n, a, b, c]) => <div key={a}><b>{String(n).padStart(2, '0')}</b><span>{plural(n, a, b, c)}</span></div>)}</div>;
}

export const Home = () => <>
  <section className="hero">
    <span className="ghost" aria-hidden="true">БЕСТСЕЛЛЕР</span>
    <div className="hero-text"><h1>Женская коллекция</h1><p className="sale">Скидки до 40%</p>
      <div className="hero-btns"><Link className="btn dark" to={catUrl('Женщинам')}>За покупками <ArrowRight /></Link>
        <Link className="btn line" to="/look"><Shirt /> Собери образ</Link></div></div>
    <img src={img('hero')} alt="Улыбающаяся девушка в ярко-розовом костюме" width="1584" height="1772" {...{ fetchpriority: 'high' }} />
  </section>
  <section className="wrap sect"><Slider title="Категории" className="cats">
    {CATS.map(([i, t, c]) => <Link key={i} className="cat" to={catUrl(c)}><img src={img(i)} alt="" loading="lazy" width="520" height="717" /><b>{t}</b></Link>)}
  </Slider></section>
  <section className="wrap sect look-ad"><div><h2>Собери образ</h2><p>Верх, низ, обувь и сумка на одном экране. Листайте вещи, закрепляйте удачные и смотрите цену всего образа сразу.</p>
    <Link className="btn dark" to="/look">Начать <ArrowRight /></Link></div>
    <Link className="look-ad-pics" to="/look" tabIndex={-1} aria-hidden="true">{['tweed', 'jeans-blue', 'stilettos', 'olive-bag'].map((n) => <img key={n} src={imgSm(n)} alt="" loading="lazy" width="800" height="1006" />)}</Link></section>
  <section className="wrap sect"><h2 className="mid">Хиты продаж</h2><div className="grid4">{PRODUCTS.filter((p) => p.best).slice(0, 8).map((p) => <ProductCard key={p.id} p={p} />)}</div></section>
  <section className="wrap sect deal"><div><h2>Предложения месяца</h2><p>Собрали вещи, которые сейчас можно купить выгоднее. Цены со скидкой действуют до конца месяца.</p><Countdown />
    <Link className="btn dark" to="/catalog">Смотреть все товары <ArrowRight /></Link></div><img src={img('deal')} alt="Девушка в широкополой шляпе и чёрном пальто" loading="lazy" width="1101" height="990" /></section>
  <section className="says"><div className="wrap"><Slider title="Что говорят покупатели" className="say-list">
    {TESTIMONIALS.map((t, i) => <figure key={t.name}><Stars n={5} /><blockquote>{t.text}</blockquote><figcaption><img src={img(i < 3 ? `person-${i + 1}` : 'avatar')} alt="" /><span><b>{t.name}</b>{t.role}</span></figcaption></figure>)}
  </Slider></div></section>
  <section className="wrap sect"><h2 className="mid">Мы в соцсетях</h2><div className="grid4 social">{[1, 2, 3, 4].map((i) => <div key={i}><img src={img(`social-${i}`)} alt="Образ из коллекции" loading="lazy" width="520" height="522" /><span><Camera /></span></div>)}</div></section>
  <Features />
</>;
