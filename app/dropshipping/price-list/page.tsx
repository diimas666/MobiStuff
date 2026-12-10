import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import PrintButton from '@/components/partners/PrintButton';
import { getPriceList } from '@/lib/partnerPriceList';
import { catalogCategory } from '@/data/catalogCategory';
import { DROP_SERVICE_PERCENT } from '@/data/partnerTerms';
import { SITE_NAME } from '@/lib/site';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Прайс для дропшиперів',
  robots: { index: false, follow: false },
};

const fmt = (n: number) => new Intl.NumberFormat('uk-UA').format(n);

type Props = { searchParams: Promise<{ category?: string; inStock?: string }> };

/** Прайс для друку / збереження в PDF (Ctrl+P → «Зберегти як PDF») */
export default async function PriceListPage({ searchParams }: Props) {
  const sp = await searchParams;
  const cat = catalogCategory.find((c) => c.slug === sp.category);
  const rows = await getPriceList({ category: cat?.slug, inStockOnly: sp.inStock === '1' });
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
        <PrintButton />
      </div>

      <div className="panel p-6 sm:p-10 print:rounded-none print:p-0">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line-soft pb-6">
          <div>
            <div className="text-[26px] font-semibold tracking-tight">{SITE_NAME}</div>
            <h1 className="mt-1 text-[18px] font-semibold text-accent">
              Прайс для дропшиперів{cat ? ` · ${cat.title}` : ''}
            </h1>
          </div>
          <div className="text-right text-[13px] text-ink-2">
            <div>Актуально на {date}</div>
            <div>Позицій: {fmt(rows.length)} · Дроп-ціна = ціна сайту +{DROP_SERVICE_PERCENT}%</div>
          </div>
        </header>

        {rows.length === 0 && <p className="py-10 text-center text-ink-2">У цій категорії зараз немає товарів.</p>}

        {[...groups].map(([group, items]) => (
          <section key={group} className="mt-8 break-inside-avoid-page">
            <h2 className="mb-3 text-[16px] font-semibold">{group}</h2>
            <table className="w-full border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-line text-left text-ink-2">
                  <th className="w-12 py-2 pr-3 font-medium">Фото</th>
                  <th className="py-2 pr-3 font-medium">Назва</th>
                  <th className="hidden py-2 pr-3 font-medium sm:table-cell print:table-cell">Бренд</th>
                  <th className="py-2 pr-3 text-right font-medium whitespace-nowrap">Сайт, ₴</th>
                  <th className="py-2 text-right font-medium whitespace-nowrap">Дроп, ₴</th>
                </tr>
              </thead>
              <tbody>
                {items.map((r) => (
                  <tr key={r.id} className="break-inside-avoid border-b border-line-soft align-middle">
                    <td className="py-1.5 pr-3">
                      {r.image && (
                         
                        <img src={r.image} alt="" width={40} height={40} loading="lazy" className="h-10 w-10 rounded-md object-contain" />
                      )}
                    </td>
                    <td className="py-1.5 pr-3">
                      <a href={r.url} className="hover:underline">{r.title}</a>
                      {!r.inStock && <span className="ml-2 text-[11px] text-sale">немає</span>}
                    </td>
                    <td className="hidden py-1.5 pr-3 text-ink-2 sm:table-cell print:table-cell">{r.brand}</td>
                    <td className="py-1.5 pr-3 text-right text-ink-2 tabular-nums">{fmt(r.price)}</td>
                    <td className="py-1.5 text-right font-semibold tabular-nums">{fmt(r.dropPrice)}</td>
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
