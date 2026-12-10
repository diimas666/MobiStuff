import { NextResponse } from 'next/server';
import { getUsdRate } from '@/lib/adminAnalytics';
import { DROP_SERVICE_PERCENT, PARTNER_USD_RATE_FALLBACK, WHOLESALE_TIERS } from '@/data/partnerTerms';

/** Умови партнерів для застосунку: рівні знижок, дроп-націнка, курс $ */
export async function GET() {
  let usdRate = PARTNER_USD_RATE_FALLBACK;
  try {
    const r = await getUsdRate();
    if (Number.isFinite(r) && r > 10 && r < 200) usdRate = r;
  } catch {
    /* курс не підвантажився — лишаємо резервний */
  }
  return NextResponse.json(
    {
      tiers: WHOLESALE_TIERS.map(({ id, name, fromUsd, discount, note, perks }) => ({ id, name, fromUsd, discount, note, perks })),
      dropPercent: DROP_SERVICE_PERCENT,
      usdRate: Math.round(usdRate * 100) / 100,
    },
    { headers: { 'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=21600' } },
  );
}
