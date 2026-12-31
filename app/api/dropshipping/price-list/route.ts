import { getPriceList, resolvePriceListScope, type PriceListRow } from '@/lib/partnerPriceList';
import { catalogCategory } from '@/data/catalogCategory';
import { DROP_SERVICE_PERCENT } from '@/data/partnerTerms';
import { SITE_NAME, absoluteUrl } from '@/lib/site';
import { rateLimited } from '@/lib/rateLimit';
import { renderPriceListPdf } from '@/lib/priceListPdf';

/**
 * Вивантаження прайсу для дропшиперів:
 *   ?format=csv  — Excel (CSV з BOM і «;», відкривається в Excel / Google Таблицях)
 *   ?format=xml  — YML для Prom.ua, Rozetka, Хорошоп, OpenCart; <price> = дроп-ціна + ?markup=N% (за замовчуванням 20%)
 *   ?category=<slug>  ?inStock=1
 *   ?format=pdf  — PDF-прайс (A4, ціни сайту й дроп-ціни, назви — посилання на товари)
 * Версія для друку з фото — сторінка /dropshipping/price-list?view=print.
 */
export const revalidate = 3600;
export const maxDuration = 60;

const DEFAULT_FEED_MARKUP = 20;

const esc = (v: unknown) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
     
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');

/** Текст для CDATA: без керівних символів і без «]]>» */
const cdata = (v: string) =>
   
  v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/]]>/g, ']]]]><![CDATA[>');

const csvCell = (v: unknown) => {
  let s = String(v ?? '').replace(/\r?\n/g, ' ');
  // захист від формул у Excel / Google Таблицях
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[";]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** Головне фото + решта, без повторів (до 10 — ліміт маркетплейсів) */
const photosOf = (r: PriceListRow) => [...new Set([r.image, ...r.images])].filter(Boolean).slice(0, 10);

/**
 * Віддаємо файл частинами: увесь каталог з описами й фото може бути більшим за 4,5 МБ —
 * це ліміт Vercel на звичайну відповідь, а на потокову він не діє.
 */
function streamed(data: string | Uint8Array) {
  const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : data;
  const CHUNK = 256 * 1024;
  let offset = 0;
  return new ReadableStream<Uint8Array>({
    pull(controller) {
      if (offset < bytes.length) {
        controller.enqueue(bytes.slice(offset, offset + CHUNK));
        offset += CHUNK;
      }
      if (offset >= bytes.length) controller.close();
    },
  });
}

function toCsv(rows: PriceListRow[]) {
  const head = ['Артикул', 'Назва', 'Бренд', 'Категорія', 'Підкатегорія', 'Ціна на сайті, грн', `Дроп-ціна (+${DROP_SERVICE_PERCENT}%), грн`, 'Наявність', 'Посилання', 'Фото', 'Усі фото', 'Опис'];
  const lines = rows.map((r) =>
    [r.id, r.title, r.brand, r.category, r.subcategory, r.price, r.dropPrice, r.inStock ? 'В наявності' : 'Немає', r.url, r.image, photosOf(r).join(', '), r.description.slice(0, 3000)]
      .map(csvCell)
      .join(';')
  );
  // BOM — щоб Excel одразу показав кирилицю
  return '﻿' + [head.join(';'), ...lines].join('\r\n');
}

function toYml(rows: PriceListRow[], markup: number) {
  const usedCats = new Set(rows.map((r) => r.categorySlug));
  const cats = catalogCategory.filter((c) => usedCats.has(c.slug));
  const catId = new Map(cats.map((c, i) => [c.slug, i + 1]));
  const date = new Date().toISOString().slice(0, 16).replace('T', ' ');

  const offers = rows
    .filter((r) => r.image)
    .map(
      (r) => `      <offer id="${esc(r.id)}" available="${r.inStock}">
        <url>${esc(r.url)}</url>
        <price>${Math.ceil(r.dropPrice * (1 + markup / 100))}</price>
        <currencyId>UAH</currencyId>
        <categoryId>${catId.get(r.categorySlug) ?? 0}</categoryId>
${photosOf(r).map((i) => `        <picture>${esc(i)}</picture>`).join('\n')}
        <name>${esc(r.title)}</name>
        <vendor>${esc(r.brand || SITE_NAME)}</vendor>
        <vendorCode>${esc(r.id)}</vendorCode>
        <description><![CDATA[${cdata(r.description.slice(0, 3000))}]]></description>
        <param name="Дроп-ціна">${r.dropPrice}</param>
      </offer>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<yml_catalog date="${date}">
  <shop>
    <name>${esc(SITE_NAME)}</name>
    <company>${esc(SITE_NAME)}</company>
    <url>${esc(absoluteUrl('/'))}</url>
    <currencies><currency id="UAH" rate="1"/></currencies>
    <categories>
${cats.map((c) => `      <category id="${catId.get(c.slug)}">${esc(c.title)}</category>`).join('\n')}
    </categories>
    <offers>
${offers}
    </offers>
  </shop>
</yml_catalog>`;
}

export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const formatParam = sp.get('format');
  const format = formatParam === 'xml' || formatParam === 'pdf' ? formatParam : 'csv';
  // XML-фід регулярно забирають маркетплейси з одних і тих самих IP — для нього ліміт значно вищий
  if (await rateLimited(req, `price-list-${format}`, format === 'xml' ? 600 : 30, 10 * 60 * 1000)) {
    return new Response('Забагато запитів. Спробуйте пізніше.', { status: 429 });
  }
  // наценка дропшипера для ціни у фіді, % від дроп-ціни
  const markupRaw = Number(sp.get('markup'));
  const markup = sp.has('markup') && Number.isFinite(markupRaw) ? Math.min(300, Math.max(0, Math.round(markupRaw))) : DEFAULT_FEED_MARKUP;
  const scope = resolvePriceListScope(sp.get('category'));
  const rows = await getPriceList({
    category: scope?.category,
    subcategory: scope?.subcategory,
    inStockOnly: sp.get('inStock') === '1',
  });

  const stamp = new Date().toISOString().slice(0, 10);
  const scopeSlug = scope?.subcategory ?? scope?.category;
  const base = `mobistuff-drop-${scopeSlug ? scopeSlug.replace(/^category-/, '') + '-' : ''}${stamp}`;

  if (format === 'pdf') {
    const pdf = await renderPriceListPdf(rows, { categoryTitle: scope?.title });
    return new Response(streamed(new Uint8Array(pdf)), {
      headers: {
        'Content-Type': 'application/pdf',
        // inline — на телефоні PDF одразу відкривається, звідти його можна зберегти чи переслати
        'Content-Disposition': `inline; filename="${base}.pdf"`,
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
      },
    });
  }

  if (format === 'xml') {
    return new Response(streamed(toYml(rows, markup)), {
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
      },
    });
  }
  return new Response(streamed(toCsv(rows)), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${base}.csv"`,
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
