import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft, Download } from 'lucide-react';
import { catalogCategory } from '@/data/catalogCategory';
import PriceListPageFilter from '@/components/partners/PriceListPageFilter';
import PrintButton from '@/components/partners/PrintButton';
import { getPriceList, resolvePriceListScope } from '@/lib/partnerPriceList';
import { DROP_SERVICE_PERCENT } from '@/data/partnerTerms';
import { SITE_NAME } from '@/lib/site';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Прайс для дропшиперів',
  robots: { index: false, follow: false },
};

const fmt = (n: number) => new Intl.NumberFormat('uk-UA').format(n);

type Props = { searchParams: Promise<{ category?: string; inStock?: string; view?: string }> };

/**
 * Без ?view=print сторінка веде на готовий PDF (так її відкриває й мобільний застосунок 1.3).
 * ?view=print — версія з фото для друку (Ctrl+P → «Зберегти як PDF»).
 */
export default async function PriceListPage({ searchParams }: Props) {
  const sp = await searchParams;
  const scope = resolvePriceListScope(sp.category);
  if (sp.view !== 'print') {
    const qs = new URLSearchParams({ format: 'pdf' });
    if (scope) qs.set('category', scope.subcategory ?? scope.category ?? '');
    // за замовчуванням — тільки товари в наявності (як галочка на сторінці дропшипінгу)
    if (sp.inStock !== '0') qs.set('inStock', '1');
    redirect(`/api/dropshipping/price-list?${qs}`);
  }
  const rows = await getPriceList({
    category: scope?.category,
    subcategory: scope?.subcategory,
    inStockOnly: sp.inStock === '1',
  });
  const date = new Intl.DateTimeFormat('uk-UA', { dateStyle: 'long' }).format(new Date());

  // групуємо за категорією → підкатегорією
  const groups = new Map<string, typeof rows>();
  for (const r of rows) {
    const key = [r.category, r.subcategory].filter(Boolean).join(' · ') || 'Інше';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(r);
  }

  return (
    <div className="pb-10 print:pb-0">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href="/dropshipping#export" className="link-more text-[15px]">
          <ArrowLeft className="h-4 w-4" /> Назад до дропшипінгу
        </Link>
        <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
            <PriceListPageFilter
              value={scope?.subcategory ?? scope?.category ?? ''}
              inStock={sp.inStock === '1'}
              categories={catalogCategory.map((c) => ({
                slug: c.slug,
                title: c.title,
                subcategories: c.subcategories.map((s) => ({ slug: s.slug, title: s.title })),
              }))}
            />
          <a
            href={`/api/dropshipping/price-list?${new URLSearchParams({
              format: 'pdf',
              ...(scope ? { category: scope.subcategory ?? scope.category ?? '' } : {}),
              ...(sp.inStock === '1' ? { inStock: '1' } : {}),
            })}`}
            target="_blank"
            rel="noopener"
            className="btn-primary"
          >
            <Download className="h-5 w-5" />
            Завантажити PDF
          </a>
          <span className="hidden sm:inline-flex">
            <PrintButton />
          </span>
        </div>
      </div>

      <div className="panel p-4 sm:p-10 print:rounded-none print:p-0">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line-soft pb-6">
          <div>
            <div className="text-[26px] font-semibold tracking-tight">{SITE_NAME}</div>
            <h1 className="mt-1 text-[18px] font-semibold text-accent">
              Прайс для дропшиперів{scope ? ` · ${scope.title}` : ''}
            </h1>
          </div>
          <div className="text-[13px] text-ink-2 sm:text-right">
            <div>
              Актуально на <b className="font-semibold text-ink">{date}</b>
            </div>
            <div>
              Позицій: <b className="font-semibold text-ink">{fmt(rows.length)}</b> · Дроп-ціна = ціна сайту{' '}
              <b className="font-semibold text-ink">+{DROP_SERVICE_PERCENT}%</b>
            </div>
          </div>
        </header>

        {rows.length === 0 && <p className="py-10 text-center text-ink-2">У цій категорії зараз немає товарів.</p>}

        {[...groups].map(([group, items]) => (
          <section key={group} className="mt-8 break-inside-avoid-page">
            <h2 className="mb-3 text-[16px] font-semibold">{group}</h2>
            <table className="w-full table-fixed border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-line text-left text-ink-2">
                  <th className="hidden w-14 py-2 pr-3 font-medium sm:table-cell print:table-cell">Фото</th>
                  <th className="py-2 pr-2 font-medium">Назва</th>
                  <th className="hidden w-32 py-2 pr-3 font-medium sm:table-cell print:table-cell">Бренд</th>
                  <th className="w-[60px] py-2 pr-2 text-right font-medium whitespace-nowrap sm:w-20">Сайт, ₴</th>
                  <th className="w-[60px] py-2 text-right font-medium whitespace-nowrap sm:w-20">Дроп, ₴</th>
                </tr>
              </thead>
              <tbody>
                {items.map((r) => (
                  <tr key={r.id} className="break-inside-avoid border-b border-line-soft align-middle">
                    <td className="hidden py-1.5 pr-3 sm:table-cell print:table-cell">
                      {r.image && (
                         
                        <img src={r.image} alt="" width={40} height={40} loading="lazy" className="h-10 w-10 rounded-md object-contain" />
                      )}
                    </td>
                    <td className="py-1.5 pr-2 break-words">
                      <a href={r.url} className="hover:underline">{r.title}</a>
                      {!r.inStock && <span className="ml-2 text-[11px] text-sale">немає</span>}
                    </td>
                    <td className="hidden truncate py-1.5 pr-3 text-ink-2 sm:table-cell print:table-cell">{r.brand}</td>
                    <td className="py-1.5 pr-2 text-right whitespace-nowrap text-ink-2 tabular-nums">{fmt(r.price)}</td>
                    <td className="py-1.5 text-right font-semibold whitespace-nowrap tabular-nums">{fmt(r.dropPrice)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ))}
      </div>
    </div>
  );
}
