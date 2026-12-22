import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { seoTags } from './seo';

/** Обновляет <head> при переходах внутри сайта. Первую страницу отдаёт уже готовый HTML. */
export function Head() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.head.querySelectorAll('[data-seo]').forEach((e) => e.remove());
    for (const { tag, attrs = {}, text } of seoTags(pathname)) {
      const e = document.createElement(tag);
      e.dataset.seo = '';
      for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
      if (text) e.textContent = text;
      document.head.append(e);
    }
  }, [pathname]);
  return null;
}
