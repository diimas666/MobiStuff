'use client';

import { useRouter } from 'next/navigation';
import PriceListCategorySheet, { type PriceListCategory } from '@/components/partners/PriceListCategorySheet';

/** Фільтр категорії на сторінці прайсу — оновлює ?category= */
export default function PriceListPageFilter({
  categories,
  value,
  inStock,
}: {
  categories: PriceListCategory[];
  value: string;
  inStock: boolean;
}) {
  const router = useRouter();
  return (
    <PriceListCategorySheet
      categories={categories}
      value={value}
      onChange={(slug) => {
        const qs = new URLSearchParams({ view: 'print' });
        if (slug) qs.set('category', slug);
        if (inStock) qs.set('inStock', '1');
        router.push(`/dropshipping/price-list?${qs}`);
      }}
      className="w-full sm:w-auto sm:max-w-sm"
    />
  );
}
