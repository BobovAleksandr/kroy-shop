import { useRef, type TouchEvent } from 'react';

/** Горизонтальный свайп пальцем. -1 – к предыдущему, 1 – к следующему. */
export function useSwipe(go: (d: 1 | -1) => void) {
  const from = useRef<[number, number] | null>(null);
  return {
    onTouchStart: (e: TouchEvent) => { from.current = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; },
    onTouchEnd: (e: TouchEvent) => {
      if (!from.current) return;
      const dx = e.changedTouches[0].clientX - from.current[0], dy = e.changedTouches[0].clientY - from.current[1];
      from.current = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
    },
  };
}
