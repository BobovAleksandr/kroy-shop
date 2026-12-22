/** Всё SEO в одном месте: заголовки, описания, canonical, Open Graph и разметка schema.org.
 *  Один и тот же код работает в браузере (src/Head.tsx) и при сборке готового HTML (scripts/prerender.mjs). */
import { BRAND } from './brand';
import { CAT_INFO, CATS, catUrl, COLORS, imgPath as img, parseCatalog, photos, PER, productBySlug, productUrl, PRODUCTS, rub } from './data';
import { POSTS } from './posts';
import { DELIVERY, FREE_FROM as FREE } from './store';

export type Tag = { tag: 'title' | 'meta' | 'link' | 'script'; attrs?: Record<string, string>; text?: string };
type Page = { title: string; description: string; index?: boolean; image?: string; imageAlt?: string; type?: 'website' | 'article' | 'product'; ld?: object[]; extra?: Tag[] };

export const abs = (path: string) => BRAND.url.replace(/\/$/, '') + path;

const ORG = { '@type': 'OnlineStore', '@id': abs('/#org'), name: BRAND.name, url: abs('/'), logo: abs('/icon-512.png') };
/** Заглушки контактов в разметку не попадают: поисковик принял бы их за настоящие. */
const orgFull = () => ({
  ...ORG,
  ...(BRAND.phone.includes('000-00-00') ? {} : { telephone: BRAND.phone }),
  ...(BRAND.email.endsWith('example.com') ? {} : { email: BRAND.email }),
  ...(BRAND.address.includes('Примерная') ? {} : { address: BRAND.address }),
});
const crumbs = (items: [string, string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [['Главная', '/'], ...items].map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(path) })),
});

const INFO: Record<string, [title: string, description: string, index?: boolean]> = {
  '/about': ['О магазине', `${BRAND.name} – магазин одежды, обуви и аксессуаров для взрослых и детей. Рассказываем, как выбираем вещи и помогаем с размером до покупки.`],
  '/look': ['Собери образ: подбор одежды онлайн', 'Соберите образ из одежды, обуви, сумки и аксессуаров: листайте вещи, закрепляйте понравившиеся, смотрите общую цену и кладите всё в корзину сразу.'],
  '/contacts': ['Контакты', `Как связаться с магазином ${BRAND.name}: телефон, почта, адрес, часы работы и форма для вопросов о заказе, доставке и обмене.`],
  '/delivery': ['Доставка и оплата', `Доставка курьером и в пункт выдачи по России за ${rub(DELIVERY)}, бесплатно при заказе от ${rub(FREE)}. Оплата картой, через СБП или при получении.`],
  '/returns': ['Обмен и возврат', 'Обменять или вернуть вещь можно в течение 30 дней. Рассказываем, что сохранить, как оформить заявку и кто платит за пересылку.'],
  '/sizes': ['Таблица размеров одежды и обуви', 'Таблицы размеров женской, мужской и детской одежды и обуви в сантиметрах. Сравните свои мерки и выберите размер с первого раза.'],
  '/faq': ['Вопросы и ответы', 'Ответы на частые вопросы о заказе, промокодах, оплате, доставке, выборе размера и обмене в интернет-магазине одежды.'],
  '/careers': ['Вакансии', `Открытые вакансии магазина ${BRAND.name}: стилист-консультант, менеджер по закупкам, специалист поддержки. Условия и порядок отклика.`],
  // Пока это шаблоны без реквизитов, в поиске им делать нечего. Впишете реквизиты – поменяйте false на true.
  '/privacy': ['Политика конфиденциальности', 'Какие персональные данные нужны магазину, зачем они используются, кому передаются и как их удалить.', false],
  '/terms': ['Условия продажи', 'Правила покупки в интернет-магазине: оформление заказа, цена, доставка, обмен, возврат и претензии.', false],
};
/** Личные страницы: открываются по прямой ссылке, но в поиск не попадают. */
export const PRIVATE: Record<string, string> = {
  '/login': 'Вход', '/signup': 'Регистрация', '/forgot': 'Восстановление пароля', '/otp': 'Код подтверждения',
  '/cart': 'Корзина', '/checkout': 'Оформление заказа', '/checkout/address': 'Адрес доставки', '/checkout/payment': 'Способ оплаты', '/checkout/review': 'Проверка заказа',
  '/profile': 'Мой профиль', '/profile/orders': 'Мои заказы', '/profile/wishlist': 'Избранное', '/profile/addresses': 'Адреса', '/profile/cards': 'Сохранённые карты', '/profile/notifications': 'Уведомления', '/profile/settings': 'Настройки',
};

const inCat = (c?: string) => PRODUCTS.filter((p) => !c || p.cats.includes(c));
const NOT_FOUND: Page = { title: 'Страница не найдена', description: 'Такой страницы нет. Перейдите в каталог или на главную.', index: false };

function pageFor(path: string): Page {
  if (path === '/') return {
    title: `${BRAND.name} – интернет-магазин одежды, обуви и аксессуаров`,
    description: `Женская, мужская и детская одежда, обувь, сумки и аксессуары в интернет-магазине ${BRAND.name}. Доставка по России, обмен 30 дней, бесплатно от ${rub(FREE)}.`,
    ld: [orgFull(), { '@type': 'WebSite', '@id': abs('/#site'), name: BRAND.name, url: abs('/'), inLanguage: 'ru-RU', publisher: { '@id': abs('/#org') } }],
  };
  if (path in PRIVATE) return { title: PRIVATE[path], description: `${PRIVATE[path]} в интернет-магазине ${BRAND.name}.`, index: false };
  if (path in INFO) { const [title, description, index] = INFO[path]; return { title, description, index, ld: [crumbs([[title, path]])] }; }

  if (path === '/catalog' || path.startsWith('/catalog/')) {
    const c = parseCatalog(path.slice(9));
    if (!c) return NOT_FOUND;
    const list = inCat(c.cat), pages = Math.ceil(list.length / PER);
    if (c.page > pages) return NOT_FOUND;
    const info = CAT_INFO[c.cat ?? ''], n = c.page > 1 ? ` – страница ${c.page}` : '';
    return {
      title: info.title + n, description: (n ? `Страница ${c.page} из ${pages}. ` : '') + info.description,
      ld: [crumbs([['Каталог', '/catalog'], ...(c.cat ? [[info.h1, catUrl(c.cat)] as [string, string]] : [])]),
        { '@type': 'ItemList', name: info.h1, itemListElement: [...list].reverse().slice((c.page - 1) * PER, c.page * PER).map((p, i) => ({ '@type': 'ListItem', position: (c.page - 1) * PER + i + 1, url: abs(productUrl(p)), name: p.title })) }],
    };
  }

  if (path.startsWith('/product/')) {
    const p = productBySlug(path.slice(9));
    if (!p) return NOT_FOUND;
    const main = p.cats[0], colors = p.colors.map((x) => COLORS[x].name.toLowerCase()).join(', ');
    return {
      title: `${p.title} ${p.brand} – купить за ${rub(p.price)}`, type: 'product', image: `/og/${p.img}.jpg`, imageAlt: `${p.title}, ${p.brand}`,
      description: `${p.about} Цвет: ${colors}.${p.sizes.length > 1 ? ` Размеры: ${p.sizes[0]}–${p.sizes[p.sizes.length - 1]}.` : ''}`,
      extra: [{ tag: 'meta', attrs: { property: 'product:price:amount', content: String(p.price) } }, { tag: 'meta', attrs: { property: 'product:price:currency', content: 'RUB' } }],
      // aggregateRating здесь нет намеренно: отзывы на сайте демонстрационные, за выдуманный рейтинг поисковики накладывают санкции.
      ld: [crumbs([['Каталог', '/catalog'], [CAT_INFO[main].h1, catUrl(main)], [p.title, productUrl(p)]]), {
        '@type': 'Product', name: `${p.title} ${p.brand}`, description: p.about, image: p.colors.flatMap((c) => photos(p, c)).map((n) => abs(img(n))), sku: `KR-${String(p.id).padStart(4, '0')}`, color: colors, category: p.cats.join(' / '),
        brand: { '@type': 'Brand', name: p.brand },
        offers: {
          '@type': 'Offer', url: abs(productUrl(p)), price: p.price, priceCurrency: 'RUB', availability: 'https://schema.org/InStock', itemCondition: 'https://schema.org/NewCondition', seller: { '@id': abs('/#org') },
          shippingDetails: {
            '@type': 'OfferShippingDetails', shippingRate: { '@type': 'MonetaryAmount', value: DELIVERY, currency: 'RUB' }, shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'RU' },
            deliveryTime: { '@type': 'ShippingDeliveryTime', handlingTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 1, unitCode: 'DAY' }, transitTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 7, unitCode: 'DAY' } },
          },
          hasMerchantReturnPolicy: { '@type': 'MerchantReturnPolicy', applicableCountry: 'RU', returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow', merchantReturnDays: 30, returnMethod: 'https://schema.org/ReturnByMail', returnFees: 'https://schema.org/ReturnFeesCustomerResponsibility' },
        },
      }, ORG],
    };
  }

  if (path === '/blog') return { title: 'Блог о стиле и уходе за вещами', description: 'Статьи о том, как собрать капсульный гардероб, снять мерки, сочетать цвета и ухаживать за трикотажем и кожаной обувью.', ld: [crumbs([['Блог', '/blog']])] };
  const post = POSTS.find((x) => path === `/blog/${x.slug}`);
  if (post) return {
    title: post.title, description: post.lead, type: 'article', image: `/og/${post.img}.jpg`, imageAlt: post.title,
    extra: [{ tag: 'meta', attrs: { property: 'article:published_time', content: post.date } }, { tag: 'meta', attrs: { property: 'article:section', content: post.tag } }],
    ld: [crumbs([['Блог', '/blog'], [post.title, path]]), { '@type': 'BlogPosting', headline: post.title, description: post.lead, image: [abs(img(post.img))], datePublished: post.date, dateModified: post.date, inLanguage: 'ru-RU', articleSection: post.tag, mainEntityOfPage: abs(path), author: { '@id': abs('/#org') }, publisher: { '@id': abs('/#org') } }, ORG],
  };
  return NOT_FOUND;
}

export const normalize = (pathname: string) => { let p = pathname; try { p = decodeURI(p); } catch { /* битый адрес: оставляем как есть */ } return p.replace(/\/+$/, '') || '/'; };

export function seoTags(pathname: string): Tag[] {
  const path = normalize(pathname), p = pageFor(path), index = p.index !== false;
  const title = p.title.includes(BRAND.name) ? p.title : `${p.title} | ${BRAND.name}`;
  const image = abs(p.image ?? '/og/default.jpg'), meta = (name: string, content: string): Tag => ({ tag: 'meta', attrs: { name, content } }), og = (property: string, content: string): Tag => ({ tag: 'meta', attrs: { property, content } });
  return [
    { tag: 'title', text: title }, meta('description', p.description),
    meta('robots', index ? 'index, follow, max-image-preview:large, max-snippet:-1' : 'noindex, follow'),
    ...(index ? [{ tag: 'link', attrs: { rel: 'canonical', href: abs(path) } } as Tag] : []),
    og('og:type', p.type ?? 'website'), og('og:site_name', BRAND.name), og('og:locale', 'ru_RU'), og('og:title', title), og('og:description', p.description), og('og:url', abs(path)),
    og('og:image', image), og('og:image:type', 'image/jpeg'), og('og:image:width', '1200'), og('og:image:height', '630'), og('og:image:alt', p.imageAlt ?? `Интернет-магазин ${BRAND.name}`),
    meta('twitter:card', 'summary_large_image'),
    ...(p.extra ?? []),
    ...(path === '/' && BRAND.verifyGoogle ? [meta('google-site-verification', BRAND.verifyGoogle)] : []), ...(path === '/' && BRAND.verifyYandex ? [meta('yandex-verification', BRAND.verifyYandex)] : []),
    ...(index && p.ld ? [{ tag: 'script', attrs: { type: 'application/ld+json' }, text: JSON.stringify({ '@context': 'https://schema.org', '@graph': p.ld }).replace(/</g, '\\u003c') } as Tag] : []),
  ];
}

/** Все адреса для поиска: из них собираются готовые страницы и sitemap.xml. */
export function indexable(): { path: string; lastmod?: string; images?: string[] }[] {
  const pages = (c?: string) => Array.from({ length: Math.ceil(inCat(c).length / PER) }, (_, i) => ({ path: catUrl(c) + (i ? `/page/${i + 1}` : '') }));
  return [
    { path: '/' }, ...pages(), ...CATS.flatMap(pages), ...PRODUCTS.map((p) => ({ path: productUrl(p), images: p.colors.flatMap((c) => photos(p, c)).map((n) => abs(img(n))) })),
    { path: '/blog' }, ...POSTS.map((p) => ({ path: `/blog/${p.slug}`, lastmod: p.date, images: [abs(img(p.img))] })),
    ...Object.entries(INFO).filter(([, v]) => v[2] !== false).map(([path]) => ({ path })),
  ];
}
/** Страницы, которые собираются, но в карту сайта не идут. */
export const hiddenPages = () => Object.entries(INFO).filter(([, v]) => v[2] === false).map(([path]) => path);
