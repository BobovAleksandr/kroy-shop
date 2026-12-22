import { useEffect, useRef, useState, type PointerEvent, type WheelEvent } from 'react';
import { ArrowLeft, ArrowRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import { img, imgSm } from './data';

const MAX = 4, CLICK = 2.5, FLAT = { s: 1, x: 0, y: 0 };

/** Фото на весь экран: стрелки, свайп, зум щелчком, колесом и двумя пальцами, перетаскивание увеличенного снимка. */
export function Viewer({ photos, start, alt, onClose }: { photos: string[]; start: number; alt: string; onClose: (i: number) => void }) {
  const dlg = useRef<HTMLDialogElement>(null), stage = useRef<HTMLDivElement>(null), pic = useRef<HTMLImageElement>(null);
  const [i, setI] = useState(start), [v, setV] = useState(FLAT), [drag, setDrag] = useState(false);
  const pts = useRef(new Map<number, [number, number]>()), moved = useRef(0), pinched = useRef(false);

  useEffect(() => {
    const d = dlg.current, was = document.body.style.overflow;
    if (d && !d.open) d.showModal();
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = was; };
  }, []);

  const go = (d: number) => { if (photos.length > 1) { setI((n) => (n + d + photos.length) % photos.length); setV(FLAT); } };
  /** Не даёт увезти снимок за край экрана. */
  const clamp = (s: number, x: number, y: number) => {
    const w = pic.current!, b = stage.current!, mx = Math.max(0, (w.offsetWidth * s - b.clientWidth) / 2), my = Math.max(0, (w.offsetHeight * s - b.clientHeight) / 2);
    return s <= 1 ? FLAT : { s, x: Math.min(mx, Math.max(-mx, x)), y: Math.min(my, Math.max(-my, y)) };
  };
  /** Меняет масштаб так, чтобы точка под курсором осталась на месте. */
  const zoom = (to: (s: number) => number, cx?: number, cy?: number) => {
    const r = stage.current!.getBoundingClientRect(), px = cx === undefined ? 0 : cx - r.left - r.width / 2, py = cy === undefined ? 0 : cy - r.top - r.height / 2;
    setV((o) => { const s = Math.min(MAX, Math.max(1, to(o.s))), k = s / o.s; return clamp(s, px - (px - o.x) * k, py - (py - o.y) * k); });
  };

  const down = (e: PointerEvent) => {
    if (e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    if (!pts.current.size) { moved.current = 0; pinched.current = false; }
    pts.current.set(e.pointerId, [e.clientX, e.clientY]); setDrag(true);
  };
  const move = (e: PointerEvent) => {
    const was = pts.current.get(e.pointerId);
    if (!was) return;
    const other = [...pts.current].find(([id]) => id !== e.pointerId)?.[1], dx = e.clientX - was[0], dy = e.clientY - was[1];
    pts.current.set(e.pointerId, [e.clientX, e.clientY]);
    if (other) {
      pinched.current = true;
      const a = Math.hypot(was[0] - other[0], was[1] - other[1]), b = Math.hypot(e.clientX - other[0], e.clientY - other[1]);
      zoom((s) => s * b / (a || 1), (e.clientX + other[0]) / 2, (e.clientY + other[1]) / 2);
      return;
    }
    moved.current += Math.abs(dx) + Math.abs(dy);
    setV((o) => o.s > 1 ? clamp(o.s, o.x + dx, o.y + dy) : photos.length > 1 ? { ...o, x: o.x + dx } : o);
  };
  const up = (e: PointerEvent) => {
    if (!pts.current.delete(e.pointerId) || pts.current.size) return;
    setDrag(false);
    if (pinched.current) return;
    if (e.type === 'pointerup' && moved.current < 8) return zoom((s) => s > 1 ? 1 : CLICK, e.clientX, e.clientY);
    if (v.s === 1) { if (e.type === 'pointerup' && Math.abs(v.x) > 60) go(v.x < 0 ? 1 : -1); else setV(FLAT); }
  };

  return (
    <dialog ref={dlg} className="viewer" aria-label={`Фото: ${alt}`} onClose={() => onClose(i)}
      onKeyDown={(e) => { if (e.key === 'ArrowLeft') go(-1); else if (e.key === 'ArrowRight') go(1); else if (e.key === '+' || e.key === '=') zoom((s) => s * 1.5); else if (e.key === '-') zoom((s) => s / 1.5); }}>
      <div className="viewer-bar"><span aria-live="polite">{i + 1} / {photos.length}</span>
        <button className="round" aria-label="Уменьшить" disabled={v.s <= 1} onClick={() => zoom((s) => s / 1.5)}><ZoomOut /></button>
        <button className="round" aria-label="Увеличить" disabled={v.s >= MAX} onClick={() => zoom((s) => s * 1.5)}><ZoomIn /></button>
        <button className="round" aria-label="Закрыть" autoFocus onClick={() => dlg.current?.close()}><X /></button></div>
      <div ref={stage} className={`stage ${v.s > 1 ? 'zoomed' : ''} ${drag ? 'drag' : ''}`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onWheel={(e: WheelEvent) => zoom((s) => s * Math.exp(-e.deltaY / 400), e.clientX, e.clientY)}>
        <img key={photos[i]} ref={pic} src={img(photos[i])} alt={`${alt}, фото ${i + 1}`} width="1900" height="2390" draggable={false} style={{ transform: `translate(${v.x}px,${v.y}px) scale(${v.s})`, backgroundImage: `url(${imgSm(photos[i])})` }} />
      </div>
      {photos.length > 1 && <>
        <button className="round viewer-prev" aria-label="Предыдущее фото" onClick={() => go(-1)}><ArrowLeft /></button><button className="round viewer-next" aria-label="Следующее фото" onClick={() => go(1)}><ArrowRight /></button>
        <div className="viewer-thumbs">{photos.map((n, k) => <button key={n} aria-label={`Фото ${k + 1}`} aria-pressed={k === i} onClick={() => { setI(k); setV(FLAT); }}><img src={imgSm(n)} alt="" /></button>)}</div></>}
    </dialog>
  );
}
