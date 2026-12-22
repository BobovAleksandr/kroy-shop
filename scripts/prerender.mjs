// После сборки превращает каждую страницу в готовый HTML и пишет sitemap.xml, robots.txt и 404.html.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { pathToFileURL } from 'node:url';

const { abs, BRAND, hiddenPages, indexable, PRIVATE, render, seoTags } = await import(pathToFileURL('node_modules/.ssr/entry-server.js').href);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const html = ({ tag, attrs = {}, text }) => {
  const a = Object.entries(attrs).map(([k, v]) => ` ${k}="${esc(v)}"`).join('');
  return `<${tag}${a} data-seo>` + (tag === 'title' ? `${esc(text)}</title>` : tag === 'script' ? `${text}</script>` : '');
};
const base = new URL(BRAND.url).pathname.replace(/\/$/, '');
const template = readFileSync('dist/index.html', 'utf8');
// Шрифт нужен сразу: просим браузер загрузить его раньше стилей.
const fonts = readdirSync('dist/assets').filter((f) => /^jost-(cyrillic|latin)-wght-normal-.*\.woff2$/.test(f))
  .map((f) => `<link rel="preload" href="${base}/assets/${f}" as="font" type="font/woff2" crossorigin>`).join('');
const write = (path, file, body) => {
  const tags = seoTags(path);
  for (const t of tags) if (t.attrs?.property === 'og:image' && !existsSync('dist' + new URL(t.attrs.content).pathname.slice(base.length))) {
    console.warn(`Нет картинки ${t.attrs.content}: запустите yarn og`);
    t.attrs.content = abs('/og/default.jpg');
  }
  const out = template.replace(/<!--seo-->[\s\S]*<!--\/seo-->/, () => tags.map(html).join('\n    ') + fonts).replace('<!--app-->', () => body);
  mkdirSync(dirname(`dist${file}`), { recursive: true });
  writeFileSync(`dist${file}`, out);
};

const pages = indexable();
for (const p of [...pages.map((x) => x.path), ...hiddenPages()]) write(p, p === '/' ? '/index.html' : `${p}.html`, render(p));
for (const p of Object.keys(PRIVATE)) write(p, `${p}.html`, '');
write('/404', '/404.html', render('/404'));

writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${pages.map((p) => `  <url><loc>${esc(abs(p.path))}</loc>${p.lastmod ? `<lastmod>${p.lastmod}</lastmod>` : ''}${(p.images ?? []).map((i) => `<image:image><image:loc>${esc(i)}</image:loc></image:image>`).join('')}</url>`).join('\n')}
</urlset>
`);
// Личные страницы закрыты метатегом noindex, а не через Disallow: иначе робот не смог бы этот тег прочитать.
writeFileSync('dist/robots.txt', `User-agent: *
Allow: /

User-agent: Yandex
Allow: /
Clean-param: cat&color&size&min&max&sort&q ${base}/catalog
Clean-param: utm_source&utm_medium&utm_campaign&utm_content&utm_term&yclid&gclid

Sitemap: ${abs('/sitemap.xml')}
`);
rmSync('node_modules/.ssr', { recursive: true, force: true });
console.log(`Готовых страниц: ${pages.length + hiddenPages().length + Object.keys(PRIVATE).length + 1}, в sitemap: ${pages.length}`);
if (BRAND.url.includes('example.com')) console.warn('ВНИМАНИЕ: в src/brand.ts указан адрес example.com. Замените его на свой домен перед публикацией.');
