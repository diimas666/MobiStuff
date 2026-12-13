import ProductModel from '@/app/api/models/Product';

/** Мінімум полів акції, щоб знайти її товари */
type PromotionTarget = {
  linkType?: string;
  categorySlug?: string;
  subcategorySlug?: string | null;
};

export type PromotionProducts = {
  /** До 3 фото реальних товарів акції — для «живого» банера */
  productImages: string[];
  /** Найбільша знижка серед товарів акції (для бейджа «до -30%») */
  maxDiscount?: number;
};

const IMAGES_PER_BANNER = 3;

/** Той самий фільтр, що й на сторінці /sale (копія, щоб не було циклічного імпорту зі storefront) */
const SALE_FILTER = {
  $or: [
    { discountPercent: { $gt: 0 } },
    {
      $expr: {
        $and: [{ $gt: ['$oldPrice', '$price'] }, { $gt: ['$oldPrice', 0] }],
      },
    },
  ],
};

function discountOf(p: { discountPercent?: number; price?: number; oldPrice?: number }): number {
  if (p.discountPercent && p.discountPercent > 0) return Math.round(p.discountPercent);
  if (p.oldPrice && p.price && p.oldPrice > p.price) {
    return Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100);
  }
  return 0;
}

async function loadForPromotion(promo: PromotionTarget): Promise<PromotionProducts> {
  if (!promo.categorySlug) return { productImages: [] };

  const base: Record<string, unknown> = {
    categorySlug: promo.categorySlug,
    inStock: { $ne: false },
    image: { $exists: true, $nin: [null, ''] },
  };
  if (promo.subcategorySlug) base.subcategorySlug = promo.subcategorySlug;

  const query = (filter: Record<string, unknown>) =>
    ProductModel.find(filter)
      .select('image price oldPrice discountPercent')
      .sort({ discountPercent: -1, isTrending: -1, createdAt: -1 })
      .limit(IMAGES_PER_BANNER)
      .lean<
        {
          image?: string;
          price?: number;
          oldPrice?: number;
          discountPercent?: number;
        }[]
      >();

  // Для акції «знижки» беремо саме товари зі знижкою; якщо таких нема — будь-які з категорії
  let docs = promo.linkType === 'on_sale' ? await query({ ...base, ...SALE_FILTER }) : [];
  if (docs.length === 0) docs = await query(base);

  const productImages = docs.map(d => d.image).filter((src): src is string => Boolean(src));
  const maxDiscount = docs.reduce((max, d) => Math.max(max, discountOf(d)), 0);

  return {
    productImages,
    maxDiscount: maxDiscount > 0 ? maxDiscount : undefined,
  };
}

/** Фото товарів для кожної акції. Помилка однієї акції не ламає решту. */
export async function getPromotionProducts(promotions: PromotionTarget[]): Promise<PromotionProducts[]> {
  return Promise.all(
    promotions.map(p =>
      loadForPromotion(p).catch(error => {
        console.error('getPromotionProducts failed for', p.categorySlug, error);
        return { productImages: [] } as PromotionProducts;
      }),
    ),
  );
}
