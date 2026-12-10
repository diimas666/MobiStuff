/**
 * Умови для оптових партнерів і дропшиперів.
 * Знижки рахуються від роздрібної ціни сайту. Мінімальна наценка на сайті ≈ опт × 1.25–1.3,
 * тому навіть максимальна знижка 15% лишає заробіток з кожної позиції.
 * Щоб змінити умови — правте лише цей файл.
 */

export type WholesaleTier = {
  id: string;
  name: string;
  /** Поріг суми замовлення, $ */
  fromUsd: number;
  /** Знижка від ціни сайту, % */
  discount: number;
  note: string;
  perks: string[];
};

export const WHOLESALE_TIERS: WholesaleTier[] = [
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
];

/** Мінімальна сума оптового замовлення, $ */
export const WHOLESALE_MIN_USD = WHOLESALE_TIERS[0].fromUsd;

/** Курс для калькулятора, якщо актуальний не підвантажився */
export const PARTNER_USD_RATE_FALLBACK = 42;

/** Наценка за відправку через наш ФОП для дропшиперів, % до ціни сайту */
export const DROP_SERVICE_PERCENT = 15;

/** Дроп-ціна: ціна сайту + сервіс ФОП, округлена до гривні вгору */
export const dropPrice = (sitePrice: number) => Math.ceil(sitePrice * (1 + DROP_SERVICE_PERCENT / 100));

/** Рівень за сумою замовлення в доларах */
export const tierForUsd = (usd: number) =>
  [...WHOLESALE_TIERS].reverse().find((t) => usd >= t.fromUsd) ?? null;

/** Варіанти поля «Обсяг» у заявках — сервер приймає лише їх */
export const LEAD_VOLUMES = {
  wholesale: [`до $${WHOLESALE_MIN_USD}`, ...WHOLESALE_TIERS.map((t) => `від $${t.fromUsd} (${t.name})`)],
  dropshipping: ['1–5 замовлень на день', '5–20 замовлень на день', 'Понад 20 замовлень на день'],
} as const;

export type LeadType = keyof typeof LEAD_VOLUMES;
