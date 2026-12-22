# Крой

Интернет-магазин одежды: React, TypeScript, Vite. Бэкенда нет: корзина, избранное, адреса и заказы хранятся в localStorage браузера.

Сайт: https://bobovaleksandr.github.io/kroy-shop/. Обновляется сам после каждого пуша в `main` (`.github/workflows/pages.yml`).

- `yarn dev` – разработка, http://localhost:5180
- `yarn build` – сборка в `dist`: готовый HTML каждой страницы, `sitemap.xml`, `robots.txt`, `404.html`
- `yarn seo:check` – проверка собранных страниц: теги, дубли, разметка, битые ссылки
- `yarn og` – картинки для соцсетей и иконки, запускать после добавления товаров и статей

Название и контакты: `src/brand.ts`, а также `public/favicon.svg` и `public/site.webmanifest`. Товары и отзывы: `src/data.ts`. Тексты служебных страниц: `src/pages/Info.tsx`, статьи блога: `src/posts.ts`. Промокод и цена доставки: `src/store.tsx`.

## SEO

Заголовки, описания и разметка страниц: `src/seo.ts`. Тексты категорий: `CAT_INFO` в `src/data.ts`.

Перед запуском:

1. Впишите домен в `url` в `src/brand.ts`. Из него собираются пути к файлам, canonical, sitemap и разметка; адрес может быть с подпапкой.
2. Впишите настоящие контакты там же. Заглушки в разметку не попадают.
3. Впишите реквизиты на страницы «Конфиденциальность» и «Условия продажи», затем откройте их для поиска в `src/seo.ts`.
4. Подтвердите сайт в Search Console и Яндекс Вебмастере (`verifyGoogle`, `verifyYandex`) и отправьте `sitemap.xml`.
5. Когда появятся настоящие отзывы, добавьте `aggregateRating` в разметку товара. С демо-отзывами этого делать нельзя.

Хостинг должен открывать `/catalog/women` из файла `catalog/women.html`, а на неизвестный адрес отдавать `404.html` с кодом 404. Не направляйте все адреса на `index.html`. Для nginx:

```nginx
location / { try_files $uri $uri.html =404; }
location = / { try_files /index.html =404; }
error_page 404 /404.html;
```

## Фотографии

Бесплатная лицензия Unsplash:

- `deal`: OSPAN ALI, https://unsplash.com/photos/nyrSsBzhZ4Y
- `hero`: Joel Frank, https://unsplash.com/photos/SlcZk21A98Q
- `kids-dress`: sadiq abdulmalik, https://unsplash.com/photos/Yh7M9ikyxlw
- `longsleeve`: Christian Bolt, https://unsplash.com/photos/5b9cjjgjXKE
- `maxi`: McFollis, https://unsplash.com/photos/0NsO-nAsA_U
- `person-1`: Nolan Manning, https://unsplash.com/photos/Ll9YOG20UFI
- `person-2`: Josias Garibay, https://unsplash.com/photos/rifCUO-4X8k
- `person-3`: Ryan Hoffman, https://unsplash.com/photos/2QDYXAEfFPk
- `sneakers`: Trendest Studio, https://unsplash.com/photos/XZ3EmAIWuz0
- `social-1`: behrouz sasani, https://unsplash.com/photos/phVUYEX5_os
- `social-3`: Mike Von, https://unsplash.com/photos/YsiSAp3ccvk
- `tee-black`: Ryan Hoffman, https://unsplash.com/photos/6Nub980bI3I
- `tweed`: Laura Chouette, https://unsplash.com/photos/69ml7nXgS-8
- `hoodie`: Christian Agbede, https://unsplash.com/photos/j0kmpcricQw
- `white-shirt`: Ernest Flowers, https://unsplash.com/photos/4CK_FYsdy1A
- `denim-jacket`: Brock Wegner, https://unsplash.com/photos/VYuV0yZc5eI
- `turtleneck`: Alex Larrondo, https://unsplash.com/photos/QLWqIZlYTbA
- `slip-dress`: Vladimir Fedotov, https://unsplash.com/photos/kEUoygxtAJI
- `watch`: Faraz Fayaz, https://unsplash.com/photos/3weffxf3mdk
- `backpack-red`: Wiser by the Mile, https://unsplash.com/photos/3o-X8WJOP5E
- `turtleneck-2`: Alex Larrondo, https://unsplash.com/photos/Hoc8u4HJO7w
- `turtleneck-3`: Alex Larrondo, https://unsplash.com/photos/qJKpxxpsMoY
- `turtleneck-4`: Alex Larrondo, https://unsplash.com/photos/hPI57BZm2bo
- `denim-jacket-2`: Brock Wegner, https://unsplash.com/photos/sN9BqTtWJIE
- `denim-jacket-3`: Brock Wegner, https://unsplash.com/photos/weia3bEeYKU
- `denim-jacket-4`: Brock Wegner, https://unsplash.com/photos/sXB3igXCXUY
- `hoodie-2`: Christian Agbede, https://unsplash.com/photos/KJe2PAhegp4
- `hoodie-3`: Christian Agbede, https://unsplash.com/photos/A_ly2r61hgw
- `hoodie-4`: Christian Agbede, https://unsplash.com/photos/Gu6nwbZLL7E
- `maxi-2`: McFollis, https://unsplash.com/photos/Vi6JHqHTdXk
- `maxi-3`: McFollis, https://unsplash.com/photos/nOEiImh3M0Q
- `tweed-2`: Laura Chouette, https://unsplash.com/photos/ZPLrwJwFQUw
- `tweed-3`: Laura Chouette, https://unsplash.com/photos/yz6FEDUG0U4
- `tweed-4`: Laura Chouette, https://unsplash.com/photos/69ml7nXgS-8
- `white-shirt-2`: Ernest Flowers, https://unsplash.com/photos/QAbh1ataz-E
- `white-shirt-3`: Ernest Flowers, https://unsplash.com/photos/4z43qea9K1E
- `white-shirt-4`: Ernest Flowers, https://unsplash.com/photos/PEuHrij7jbE
- `tee-black-2`: Ryan Hoffman, https://unsplash.com/photos/u6n1HrW0sdQ
- `slip-dress-2`: Vladimir Fedotov, https://unsplash.com/photos/E341xvuR_B8
- `longsleeve-2`: Christian Bolt, https://unsplash.com/photos/3AN5vDl28H4
- `longsleeve-3`: Christian Bolt, https://unsplash.com/photos/WhnbNX5yeJo
- `longsleeve-4`: Christian Bolt, https://unsplash.com/photos/TyGExb_egWo
- `backpack-red-2`: Wiser by the Mile, https://unsplash.com/photos/OFHkPCkhYEY
- `backpack-red-3`: Wiser by the Mile, https://unsplash.com/photos/IjDLL4EEDFg
- `watch-2`: Faraz Fayaz, https://unsplash.com/photos/j-tmpHzQRHM
- `kids-dress-2`: sadiq abdulmalik, https://unsplash.com/photos/SWqjc_JTF38
- `pocket-bag`: Fauzan Fathullah, https://unsplash.com/photos/kTozgN5CQHc
- `pocket-bag-2`: Fauzan Fathullah, https://unsplash.com/photos/VrxYEkGeQ78
- `pocket-bag-3`: Fauzan Fathullah, https://unsplash.com/photos/hLwkfi3oPp0
- `jeans-blue`: TuanAnh Blue, https://unsplash.com/photos/UinXCaBz44A
- `jeans-blue-2`: TuanAnh Blue, https://unsplash.com/photos/9yoXrG6Er_g
- `jeans-blue-3`: TuanAnh Blue, https://unsplash.com/photos/eoLn6faE5xk
- `jeans-black`: TuanAnh Blue, https://unsplash.com/photos/MmwrZZy7WtM
- `jeans-black-2`: TuanAnh Blue, https://unsplash.com/photos/h6PKsr0wDH4
- `jeans-black-3`: TuanAnh Blue, https://unsplash.com/photos/gtV6JxKPJ-o
- `jeans-black-4`: TuanAnh Blue, https://unsplash.com/photos/muo8Zdkz_4w
- `leather-jacket`: Riccardo Sartori, https://unsplash.com/photos/NOtnpXvJwFk
- `leather-jacket-2`: Riccardo Sartori, https://unsplash.com/photos/e1o9oQ0ZnMA
- `leather-jacket-3`: Riccardo Sartori, https://unsplash.com/photos/wWcRmFHeOps
- `woven-bag`: Zulfugar Karimov, https://unsplash.com/photos/3RFT5KeEBmI
- `woven-bag-2`: Zulfugar Karimov, https://unsplash.com/photos/_OK8nqLxQZM
- `woven-bag-3`: Zulfugar Karimov, https://unsplash.com/photos/WD3GGwQEscU
- `woven-bag-4`: Zulfugar Karimov, https://unsplash.com/photos/ZFNC4rGJDSs
- `olive-bag`: Farah Samy, https://unsplash.com/photos/2bPimrz-Lgo
- `olive-bag-2`: Farah Samy, https://unsplash.com/photos/J4q8A6G7qP8
- `patent-sandals`: engin akyurt, https://unsplash.com/photos/aTNcFxR3M10
- `patent-sandals-2`: engin akyurt, https://unsplash.com/photos/9x91x_fbP80
- `woven-loafers`: McFollis, https://unsplash.com/photos/PVGwSl6Lzzs
- `woven-loafers-2`: McFollis, https://unsplash.com/photos/PQ_1DuAW_pQ
- `woven-loafers-3`: McFollis, https://unsplash.com/photos/frt2Iu41_Ds
- `woven-loafers-4`: McFollis, https://unsplash.com/photos/8fK-ChLHZnc
- `suede-high`: Rydale Clothing, https://unsplash.com/photos/BwrKaVlC84Q
- `suede-high-2`: Rydale Clothing, https://unsplash.com/photos/6x-nR_QlM58
- `suede-high-3`: Rydale Clothing, https://unsplash.com/photos/9tJbHhCR9O8
- `chelsea`: Lachlan Rennie, https://unsplash.com/photos/sFTvVE8P9IQ
- `chelsea-2`: Lachlan Rennie, https://unsplash.com/photos/hu72RNWNP1I
- `chelsea-3`: Lachlan Rennie, https://unsplash.com/photos/zCTdV0m7qCA
- `stilettos`: Laura Chouette, https://unsplash.com/photos/EZXKn9P2scc
- `stilettos-2`: Laura Chouette, https://unsplash.com/photos/sl963NLr3bI
- `stilettos-3`: Laura Chouette, https://unsplash.com/photos/AlX5260JnmI
- `baby-sneakers`: Kawê Rodrigues, https://unsplash.com/photos/GpQzF1AjVN0
- `baby-sneakers-2`: Kawê Rodrigues, https://unsplash.com/photos/QaQGrLDRSFQ
- `baby-sneakers-3`: Kawê Rodrigues, https://unsplash.com/photos/zngv0qaBW0E
- `baby-sneakers-4`: Kawê Rodrigues, https://unsplash.com/photos/WTV6q0kxvrM
- `plaid-jacket`: Nathan Dumlao, https://unsplash.com/photos/RQ-bB76WYeY
- `plaid-jacket-2`: Nathan Dumlao, https://unsplash.com/photos/R3mCPKxN_wo
- `plaid-jacket-3`: Nathan Dumlao, https://unsplash.com/photos/Ks-Mur7drn8
- `plaid-jacket-4`: Nathan Dumlao, https://unsplash.com/photos/CG2abGS0FwI
- `striped-tee`: Rameez Remy, https://unsplash.com/photos/YUdbB-HtGhM
- `striped-tee-2`: Rameez Remy, https://unsplash.com/photos/SS9xo2JMNLM
- `striped-tee-3`: Rameez Remy, https://unsplash.com/photos/b-VS5mvHtsQ
- `shades`: The Indian Face, https://unsplash.com/photos/MWQjuURg-sM
- `shades-2`: The Indian Face, https://unsplash.com/photos/JxwjAMtCl1w
- `shades-3`: The Indian Face, https://unsplash.com/photos/Ure7EDTCE-Q
- `shades-4`: The Indian Face, https://unsplash.com/photos/RJ3cUWcj3XY
- `belt-brown`: seeetz, https://unsplash.com/photos/eNEa7Gsfzzs
- `belt-brown-2`: seeetz, https://unsplash.com/photos/UoxaMZtpxmw
- `belt-black`: seeetz, https://unsplash.com/photos/qTv4ePux4ck
- `belt-black-2`: seeetz, https://unsplash.com/photos/gr-4CjBmckI
- `patch-cap`: Byward Outfitters, https://unsplash.com/photos/VOxg2VOTcDU
- `patch-cap-2`: Byward Outfitters, https://unsplash.com/photos/BjbgPlZoK-0
- `patch-cap-3`: Byward Outfitters, https://unsplash.com/photos/1PY9wSPRU4Q
- `patch-cap-4`: Byward Outfitters, https://unsplash.com/photos/ZGH2SCH6iEc
- `shell-pack`: Cyberbackpack.com, https://unsplash.com/photos/B_BVXEQsGog
- `shell-pack-2`: Cyberbackpack.com, https://unsplash.com/photos/CTgXGmiQvuo
- `shell-pack-3`: Cyberbackpack.com, https://unsplash.com/photos/p8zYPbcVMt8
- `shell-pack-4`: Cyberbackpack.com, https://unsplash.com/photos/DWTzfqz9S1A
- `bird-shirt`: César O'neill, https://unsplash.com/photos/kGN_yFSix1Y
- `bird-shirt-2`: César O'neill, https://unsplash.com/photos/vtqbPbBCq_Q
- `bird-shirt-3`: César O'neill, https://unsplash.com/photos/rg3YCQqRkf8
- `red-tee`: sammy swae, https://unsplash.com/photos/3pd1-St772o
- `red-tee-2`: sammy swae, https://unsplash.com/photos/VU8DfhhitUM
- `red-tee-3`: sammy swae, https://unsplash.com/photos/JWR7A115JAM
- `drawstring-shorts`: Anastase Maragos, https://unsplash.com/photos/RIO2iLmjLi4
- `drawstring-shorts-2`: Anastase Maragos, https://unsplash.com/photos/6FNvskx8RaQ
- `drawstring-shorts-3`: Anastase Maragos, https://unsplash.com/photos/lVxQTKUfVyQ
- `drawstring-shorts-4`: Anastase Maragos, https://unsplash.com/photos/X8tmQ08vqew
- `midi-skirt`: Melbin Jacob, https://unsplash.com/photos/tlw_y7i4SdQ
- `midi-skirt-2`: Melbin Jacob, https://unsplash.com/photos/x_8zvd6_up8
- `midi-skirt-3`: Melbin Jacob, https://unsplash.com/photos/4TgqH34FzAo
- `midi-skirt-4`: Melbin Jacob, https://unsplash.com/photos/3EbASbuFCwU
- `wide-pants`: Rachel Salles, https://unsplash.com/photos/opn6K6O_AAQ
- `wide-pants-2`: Rachel Salles, https://unsplash.com/photos/AKPO3o7tNKc
- `wide-pants-3`: Rachel Salles, https://unsplash.com/photos/wM-lCbH62lQ
- `wide-pants-4`: Rachel Salles, https://unsplash.com/photos/_peojeuKMnQ
- `two-tone`: Mojtaba Fahiminia, https://unsplash.com/photos/CQzCMx_wvk4
- `two-tone-2`: Mojtaba Fahiminia, https://unsplash.com/photos/q7lul0zB0Lg
- `two-tone-3`: Mojtaba Fahiminia, https://unsplash.com/photos/t4g1gctAaKk
- `two-tone-4`: Mojtaba Fahiminia, https://unsplash.com/photos/T9IqDhJVhEU
- `backpack-red-black`: Wiser by the Mile, https://unsplash.com/photos/a-k2PQJ4_4U
- `green-sweater`: Marek Mucha, https://unsplash.com/photos/RKgmG_WJ29c
- `green-sweater-2`: Marek Mucha, https://unsplash.com/photos/R48rJetk2NY
- `green-sweater-3`: Marek Mucha, https://unsplash.com/photos/RgHvGapCgIg
- `unicorn-dress`: Modupe Falade, https://unsplash.com/photos/zuK_H5oXkOw
- `unicorn-dress-2`: Modupe Falade, https://unsplash.com/photos/GJ9ed5kqWqs
- `unicorn-dress-3`: Modupe Falade, https://unsplash.com/photos/BayzMQkraW4
- `blog-capsule`: Amanda Vick, https://unsplash.com/photos/ohWf6YuzOQk
- `blog-knit`: Tijana Drndarski, https://unsplash.com/photos/Ds4TsdS095U
- `blog-size`: Siora Photography, https://unsplash.com/photos/cixohzDpNIo
- `blog-shoes`: Amr Taha, https://unsplash.com/photos/_5Iw0kf1Rac
- `blog-colors`: Zoe, https://unsplash.com/photos/NKjIT7u5nXE
- `blog-glasses`: Apostolos Vamvouras, https://unsplash.com/photos/Pp_nVOuJMTU
- `about`: Valeria Odnovol, https://unsplash.com/photos/vFcfeKAKGlg
- `about-2`: Priscilla Du Preez, https://unsplash.com/photos/dlxLGIy-2VU

CC0, StockSnap:

- `cat-casual`: https://stocksnap.io/photo/man-smiling-X6BW9YMWXV
- `cat-western`: https://stocksnap.io/photo/woman-hat-BFNYMZK4VP
- `cat-ethnic`: https://stocksnap.io/photo/people-woman-YNT4IFIXCE
- `cat-kids`: https://stocksnap.io/photo/child-toddler-D5VVUIQNDL
- `social-2`: https://stocksnap.io/photo/white-wall-U2CLPC1BKA

Из макета Figma, права нужно проверить: `auth-*`, `social-4`, `avatar`.

У товаров два файла: `имя.webp` для страницы товара и `имя-sm.webp` (800 px) для карточек.
