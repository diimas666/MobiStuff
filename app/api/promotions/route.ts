import { NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Promotion from '@/app/api/models/Promotion';
import { ensureDefaultPromotions } from '@/lib/seedDefaultPromotions';
import { resolvePromotionImageUrl } from '@/lib/promotionMedia';
import { getPromotionProducts } from '@/lib/promotionProducts';

export async function GET() {
  try {
    await dbConnect();

    await ensureDefaultPromotions();

    const promotions = await Promotion.find({ isActive: true }).sort({ sortOrder: 1, createdAt: -1 }).lean();

    const products = await getPromotionProducts(promotions);

    return NextResponse.json(
      {
        promotions: promotions.map((item, index) => ({
          id: String(item._id),
          title: item.title,
          subtitle: item.subtitle,
          cta: item.cta,
          color: item.color,
          emoji: item.emoji,
          imageUrl: resolvePromotionImageUrl(item),
          productImages: products[index]?.productImages ?? [],
          maxDiscount: products[index]?.maxDiscount,
          linkType: item.linkType,
          categorySlug: item.categorySlug,
          categoryTitle: item.categoryTitle,
          subcategorySlug: item.subcategorySlug ?? undefined,
          subcategoryTitle: item.subcategoryTitle ?? undefined,
          sortOrder: item.sortOrder,
        })),
      },
      // Акції змінюються рідко — CDN кешує на 2 хв, застосунок не чекає на Mongo щоразу
      {
        headers: {
          'Cache-Control': 'public, s-maxage=120, stale-while-revalidate=600',
        },
      },
    );
  } catch (error: unknown) {
    console.error('GET /api/promotions failed:', error);
    return NextResponse.json({ error: 'Failed to load promotions' }, { status: 500 });
  }
}
