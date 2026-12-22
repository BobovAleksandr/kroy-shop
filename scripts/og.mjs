// Картинки 1200x630 для превью в соцсетях и иконки. Запускайте `yarn og` после добавления товаров или статей.
import { mkdirSync, readdirSync, readFileSync } from 'node:fs';
import sharp from 'sharp';

const SRC = 'public/img', OUT = 'public/og', W = 1200, H = 630;
mkdirSync(OUT, { recursive: true });
const icon = readFileSync('public/favicon.svg');
const mark = await sharp(icon, { density: 300 }).resize(84, 84).png().toBuffer();
const big = await sharp(icon, { density: 600 }).resize(220, 220).png().toBuffer();
const save = (bg, layers, name) => sharp({ create: { width: W, height: H, channels: 3, background: bg } })
  .composite([...layers, { input: mark, left: 48, top: H - 84 - 48 }]).jpeg({ quality: 84, mozjpeg: true }).toFile(`${OUT}/${name}.jpg`);
const files = readdirSync(SRC), jobs = [];

for (const f of files.filter((x) => x.endsWith('-sm.webp') && !/-\d-sm/.test(x))) {
  const name = f.replace('-sm.webp', '');
  jobs.push((async () => {
    const back = await sharp(`${SRC}/${f}`).resize(W, H, { fit: 'cover' }).blur(40).modulate({ brightness: 1.03 }).toBuffer();
    const front = await sharp(`${SRC}/${name}.webp`).resize({ height: H }).toBuffer();
    const { width } = await sharp(front).metadata();
    await save('#f4f4f6', [{ input: back }, { input: front, left: Math.round((W - width) / 2), top: 0 }], name);
  })());
}
for (const f of files.filter((x) => x.startsWith('blog-')))
  jobs.push(sharp(`${SRC}/${f}`).resize(W, H, { fit: 'cover' }).toBuffer().then((b) => save('#fff', [{ input: b }], f.replace('.webp', ''))));
jobs.push(sharp(`${SRC}/hero.webp`).resize({ height: H }).toBuffer().then((b) => sharp({ create: { width: W, height: H, channels: 3, background: '#f3f3f3' } })
  .composite([{ input: b, left: W - 563, top: 0 }, { input: big, left: 200, top: (H - 220) / 2 }]).jpeg({ quality: 86, mozjpeg: true }).toFile(`${OUT}/default.jpg`)));
for (const [name, size] of [['icon-120', 120], ['icon-192', 192], ['icon-512', 512], ['apple-touch-icon', 180]])
  jobs.push(sharp(icon, { density: 1000 }).resize(size, size).flatten({ background: '#131118' }).png().toFile(`public/${name}.png`));
await Promise.all(jobs);
console.log(`Готово: ${jobs.length} картинок`);
