import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { App } from './App';

export { BRAND } from './brand';
export { abs, hiddenPages, indexable, PRIVATE, seoTags } from './seo';
export const render = (path: string) => renderToString(<StaticRouter basename={import.meta.env.BASE_URL} location={import.meta.env.BASE_URL + path.slice(1)}><App /></StaticRouter>);
