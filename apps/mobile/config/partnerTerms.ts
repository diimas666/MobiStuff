/**
 * Умови для партнерів — дзеркало data/partnerTerms.ts на сайті.
 * Актуальні значення підтягуються з /api/partners/terms, ці — запасні (офлайн).
 */
export type WholesaleTier = {
  id: string;
  name: string;
  fromUsd: number;
  discount: number;
  note: string;
  perks: string[];
};

export type PartnerTerms = {
  tiers: WholesaleTier[];
  dropPercent: number;
  usdRate: number;
};

export const FALLBACK_PARTNER_TERMS: PartnerTerms = {
  tiers: [
    {
      id: 'start',
      name: 'Старт',
      fromUsd: 300,
      discount: 7,
      note: 'Для перших закупівель і невеликих точок',
      perks: ['Мінус 7% на кожен товар', 'Без мінімальної кількості одного артикулу', 'Відправка за 1 робочий день'],
    },
    {
      id: 'dealer',
      name: 'Дилер',
      fromUsd: 1000,
      discount: 12,
      note: 'Оптимально для магазинів і маркетплейсів',
      perks: ['Мінус 12% на кожен товар', 'Особистий менеджер', 'Пріоритетна збірка та резерв товару'],
    },
    {
      id: 'vip',
      name: 'VIP',
      fromUsd: 3000,
      discount: 15,
      note: 'Для мереж, оптовиків і постійних партнерів',
      perks: ['Мінус 15% на кожен товар', 'Індивідуальні ціни на топ-позиції', 'Відстрочка платежу для постійних партнерів'],
    },
  ],
  dropPercent: 15,
  usdRate: 42,
};

/** Рівень за сумою замовлення в доларах */
export function tierForUsd(tiers: WholesaleTier[], usd: number): WholesaleTier | null {
  return [...tiers].sort((a, b) => b.fromUsd - a.fromUsd).find(t => usd >= t.fromUsd) ?? null;
}

export function nextTier(tiers: WholesaleTier[], usd: number): WholesaleTier | null {
  return [...tiers].sort((a, b) => a.fromUsd - b.fromUsd).find(t => t.fromUsd > usd) ?? null;
}

/** Дроп-ціна: ціна сайту + сервіс ФОП, округлена вгору (як на сервері) */
export function dropPriceOf(sitePrice: number, percent: number) {
  return Math.ceil(sitePrice * (1 + percent / 100));
}

/** Сторінки на сайті */
export const PARTNER_LINKS = {
  wholesale: '/partners',
  dropshipping: '/dropshipping',
  priceListPdf: '/api/dropshipping/price-list?format=pdf',
  priceListCsv: '/api/dropshipping/price-list?format=csv',
  priceListXml: '/api/dropshipping/price-list?format=xml',
};
