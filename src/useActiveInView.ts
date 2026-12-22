import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

/** На телефоне меню разделов листается вбок: подводим его к открытому разделу. */
export function useActiveInView() {
  const { pathname } = useLocation();
  const menu = useRef<HTMLElement>(null);
  useEffect(() => {
    const m = menu.current, a = m?.querySelector<HTMLElement>('a.active');
    if (m && a) m.scrollLeft += a.getBoundingClientRect().left - m.getBoundingClientRect().left - (m.clientWidth - a.offsetWidth) / 2;
  }, [pathname]);
  return menu;
}
