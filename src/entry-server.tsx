import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { App } from './App';

export { BRAND } from './brand';
export { abs, hiddenPages, indexable, PRIVATE, seoTags } from './seo';
export const render = (path: string) => renderToString(<StaticRouter location={path}><App /></StaticRouter>);
