import 'server-only';
import dbConnect from '@/lib/dbConnect';
import Product from '@/app/api/models/Product';
import { catalogCategory } from '@/data/catalogCategory';
import { dropPrice } from '@/data/partnerTerms';
import { absoluteUrl } from '@/lib/site';
import { stripHtml } from '@/lib/htmlUtils';

export type PriceListRow = {
  id: string;
  title: string;
  brand: string;
  categorySlug: string;
  category: string;
  subcategory: string;
  price: number;
  dropPrice: number;
  inStock: boolean;
  url: string;
  image: string;
  images: string[];
  description: string;
};

const abs = (src: string) => (src?.startsWith('/') ? absoluteUrl(src) : src || '');

export type PriceListScope = { category?: string; subcategory?: string; title: string };

/** Розпізнає slug категорії або підкатегорії з каталогу (усе інше — «увесь каталог») */
export function resolvePriceListScope(slug?: string | null): PriceListScope | null {
  if (!slug) return null;
  for (const c of catalogCategory) {
    if (c.slug === slug) return { category: c.slug, title: c.title };
    const sub = c.subcategories.find((s) => s.slug === slug);
    if (sub) return { category: c.slug, subcategory: sub.slug, title: `${c.title} · ${sub.title}` };
  }
  return null;
}

/** Прайс для дропшиперів: ціна сайту + дроп-ціна. Фільтр — категорія або підкатегорія з каталогу. */
export async function getPriceList({
  category,
  subcategory,
  inStockOnly = false,
}: { category?: string; subcategory?: string; inStockOnly?: boolean } = {}) {
  const filter: Record<string, unknown> = { price: { $gt: 0 } };
  if (category) filter.categorySlug = category;
  if (subcategory) filter.subcategorySlug = subcategory;
  if (inStockOnly) filter.inStock = { $ne: false };

  await dbConnect();
  const products = await Product.find(filter)
    .select('title brand categorySlug subcategorySlug price inStock handle image images description')
    .sort({ categorySlug: 1, subcategorySlug: 1, title: 1 })
    .lean<Record<string, any>[]>();

  const catTitle = new Map(catalogCategory.map((c) => [c.slug, c.title]));
  const subTitle = new Map(catalogCategory.flatMap((c) => c.subcategories.map((s) => [s.slug, s.title] as const)));

  const rows = products.map<PriceListRow>((p) => ({
    id: String(p._id),
    title: p.title,
    brand: p.brand || '',
    categorySlug: p.categorySlug || '',
    category: catTitle.get(p.categorySlug) || '',
    subcategory: subTitle.get(p.subcategorySlug) || '',
    price: p.price,
    dropPrice: dropPrice(p.price),
    inStock: p.inStock !== false,
    url: absoluteUrl(`/product/${encodeURIComponent(p.handle)}`),
    image: abs(p.image),
    images: (p.images || []).filter(Boolean).map(abs),
    description: stripHtml(p.description || ''),
  }));
  // товари без категорії — в кінець прайсу
  return [...rows.filter((r) => r.category), ...rows.filter((r) => !r.category)];
}
