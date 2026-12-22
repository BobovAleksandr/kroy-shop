import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ChevronRight } from 'lucide-react';
import { byId, img } from '../data';
import { fmtDate, POSTS, type PostT } from '../posts';
import { ProductCard } from '../ui';
import { Info } from './Info';

const Card = ({ p }: { p: PostT }) => (
  <article className="post-card">
    <Link className="post-img" to={`/blog/${p.slug}`} tabIndex={-1} aria-hidden="true"><img src={img(p.img)} alt="" loading="lazy" width="1600" height="1067" /></Link>
    <small className="muted">{p.tag}, <time dateTime={p.date}>{fmtDate(p.date)}</time></small>
    <h2><Link to={`/blog/${p.slug}`}>{p.title}</Link></h2>
    <p>{p.lead}</p>
    <Link className="more" to={`/blog/${p.slug}`} aria-label={`Читать: ${p.title}`}>Читать <ArrowRight /></Link>
  </article>
);

export function Blog() {
  return <div className="wrap page"><div className="intro"><h1>Блог</h1><p>О том, как выбирать вещи, сочетать их и ухаживать за ними.</p></div>
    <div className="posts">{POSTS.map((p) => <Card key={p.slug} p={p} />)}</div></div>;
}

export function Post() {
  const { slug } = useParams();
  const p = POSTS.find((x) => x.slug === slug);
  if (!p) return <Info />;
  const i = POSTS.indexOf(p);
  const next = [1, 2, 3].map((d) => POSTS[(i + d) % POSTS.length]);
  return <div className="wrap post">
    <nav className="crumbs" aria-label="Навигация"><Link to="/">Главная</Link><ChevronRight /><Link to="/blog">Блог</Link><ChevronRight /><span>{p.title}</span></nav>
    <article className="prose">
      <small className="muted">{p.tag}, <time dateTime={p.date}>{fmtDate(p.date)}</time>, {p.min} мин чтения</small>
      <h1>{p.title}</h1><p className="lead">{p.lead}</p>
      <img src={img(p.img)} alt={`Иллюстрация к статье «${p.title}»`} width="1600" height="1067" {...{ fetchpriority: 'high' }} />
      {p.text.map((t) => t.startsWith('## ') ? <h2 key={t}>{t.slice(3)}</h2> : <p key={t}>{t}</p>)}
      <Link className="btn line" to="/blog"><ArrowLeft /> Все статьи</Link>
    </article>
    <section className="sect"><h2>Вещи к статье</h2><div className="grid4">{p.products.map(byId).map((x) => x && <ProductCard key={x.id} p={x} />)}</div></section>
    <section className="sect"><h2>Читайте дальше</h2><div className="posts">{next.map((x) => <Card key={x.slug} p={x} />)}</div></section>
  </div>;
}
