// Проверяет собранный сайт: `yarn build && yarn seo:check`. При ошибках завершается с кодом 1.
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const errors = [], warns = [], titles = new Map(), descs = new Map(), linked = new Set();
const un = (s) => s.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const files = readdirSync('dist', { recursive: true }).map((f) => String(f).replace(/\\/g, '/')).filter((f) => f.endsWith('.html'));
const exists = (p) => p === '/' ? existsSync('dist/index.html') : existsSync(`dist${p}.html`) || (/\.\w+$/.test(p) && existsSync(`dist${p}`));
const sitemap = [...readFileSync('dist/sitemap.xml', 'utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => un(m[1]));
const canon = new Set();
// Подпапка сайта, если он лежит не в корне домена
const base = new URL(sitemap[0]).pathname.replace(/\/$/, ''), local = (p) => p.startsWith(base) ? p.slice(base.length) || '/' : p;
let index = 0;

for (const f of files) {
  const h = readFileSync(`dist/${f}`, 'utf8'), err = (m) => errors.push(`${f}: ${m}`);
  const all = (re) => [...h.matchAll(re)].map((m) => un(m[1]));
  const meta = (n) => all(new RegExp(`<meta (?:name|property)="${n}" content="([^"]*)"`, 'g'));
  const t = all(/<title[^>]*>([^<]*)<\/title>/g), d = meta('description'), r = meta('robots'), c = all(/<link rel="canonical" href="([^"]*)"/g);
  for (const [n, v] of [['title', t], ['description', d], ['robots', r], ['og:title', meta('og:title')], ['og:image', meta('og:image')], ['og:url', meta('og:url')], ['og:description', meta('og:description')]]) if (v.length !== 1 || !v[0]) err(`${n}: ${v.length} шт.`);
  const og = local(new URL(meta('og:image')[0]).pathname);
  if (!existsSync('dist' + og)) err(`нет файла ${og}`);
  for (const j of h.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) try { JSON.parse(j[1]); } catch { err('битый JSON-LD'); }
  if (r[0].startsWith('noindex')) { if (c.length) err('canonical на закрытой странице'); if (sitemap.some((u) => u.endsWith('/' + f.replace('.html', '')))) err('закрытая страница в sitemap'); if (f !== '404.html') continue; }
  else {
    index++;
    const path = f === 'index.html' ? '/' : '/' + f.replace('.html', '');
    if (c.length !== 1 || local(new URL(c[0]).pathname) !== path) err(`canonical ${c}`); else canon.add(c[0]);
    if (titles.has(t[0])) err(`title как у ${titles.get(t[0])}`); titles.set(t[0], f);
    if (descs.has(d[0])) err(`description как у ${descs.get(d[0])}`); descs.set(d[0], f);
    if (t[0].length > 75) warns.push(`${f}: title ${t[0].length} знаков`);
    if (d[0].length < 70 || d[0].length > 190) warns.push(`${f}: description ${d[0].length} знаков`);
    if (!h.includes('application/ld+json')) err('нет разметки');
  }
  if ((h.match(/<h1[ >]/g) ?? []).length !== 1) err('h1 должен быть один');
  if (/<img(?![^>]*\balt=)[^>]*>/.test(h)) err('картинка без alt');
  for (const u of all(/<(?:a|img)[^>]*? (?:href|src)="(\/[^"]*)"/g)) { if (base && !(u + '/').startsWith(base + '/')) err(`ссылка мимо подпапки ${u}`); const p = local(u.split(/[?#]/)[0]); linked.add(p); if (!exists(p)) err(`битая ссылка ${u}`); }
}
for (const u of sitemap) { if (!canon.has(u)) errors.push(`sitemap: нет страницы ${u}`); if (!linked.has(local(new URL(u).pathname))) errors.push(`на страницу никто не ссылается: ${u}`); }
if (canon.size !== sitemap.length) errors.push(`в индексе ${canon.size}, в sitemap ${sitemap.length}`);
warns.forEach((w) => console.warn('!', w)); errors.forEach((e) => console.error('✗', e));
console.log(`Проверено страниц: ${files.length}, для поиска: ${index}. Ошибок: ${errors.length}, замечаний: ${warns.length}`);
process.exit(errors.length ? 1 : 0);
