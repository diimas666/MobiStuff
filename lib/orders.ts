import { notifyTelegram as sendTelegram, orderButtons } from '@/lib/telegram';
import mongoose from 'mongoose';
import Product from '@/app/api/models/Product';
import { DEFAULT_ORDER_STATUS, generateOrderId } from '@/lib/orderStatus';
import { normalizeUkrainianPhone } from '@/lib/phoneUtils';
import { getStoreSettings } from '@/lib/storeSettings';
import { checkPromo, PromoError } from '@/lib/promo';
import { maxRedeemable } from '@/lib/loyalty';
import { getUsdRate } from '@/lib/adminAnalytics';
import { PARTNER_USD_RATE_FALLBACK, WHOLESALE_MIN_USD, dropPrice, tierForUsd } from '@/data/partnerTerms';

const str = (v: unknown, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export class OrderValidationError extends Error {}

type RawItem = Record<string, unknown>;

/** Номер картки для виплати дропшиперу: 16 цифр + контрольна сума Луна */
export function isValidPayoutCard(digits: string) {
  if (!/^\d{16}$/.test(digits)) return false;
  let sum = 0;
  for (let i = 0; i < 16; i++) {
    let d = Number(digits[15 - i]);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return sum % 10 === 0;
}

export type OrderPartner =
  | { type: 'wholesale'; tier: string; tierName: string; discountPercent: number; discount: number; usdRate: number; payVia: 'card' | 'fop' }
  | {
      type: 'drop';
      sellerName: string;
      sellerPhone: string;
      payoutCard?: string;
      /** Накладений платіж (ціна для клієнта дропшипера); 0 — клієнт вже оплатив дропшиперу */
      codAmount: number;
      siteSubtotal: number;
      payVia: 'card' | 'fop';
    };

async function partnerUsdRate() {
  try {
    const r = await getUsdRate();
    return Number.isFinite(r) && r > 10 && r < 200 ? r : PARTNER_USD_RATE_FALLBACK;
  } catch {
    return PARTNER_USD_RATE_FALLBACK;
  }
}

/**
 * Будує замовлення з даних клієнта, НЕ довіряючи цінам і сумі з браузера:
 * ціни беруться з бази, сума рахується на сервері, статус завжди початковий.
 */
/** verifiedPhone — номер, підтверджений кодом з SMS (сесія кабінету / ключ застосунку): лише він може списати бали */
export async function buildOrderFromPayload(data: Record<string, unknown>, verifiedPhone?: string | null) {
  const name = str(data.name, 80);
  const lastName = str(data.lastName, 80);
  const phone = normalizeUkrainianPhone(str(data.phone, 30));
  const city = str(data.city, 160);
  const warehouse = str(data.warehouse, 300);

  if (!name || !phone || !city || !warehouse) {
    throw new OrderValidationError('Заповніть імʼя, телефон, місто та відділення');
  }

  // Партнерське замовлення з застосунку: опт або дропшипінг
  const rawPartner = data.partner && typeof data.partner === 'object' ? (data.partner as Record<string, unknown>) : null;
  const partnerType = rawPartner && ['wholesale', 'drop'].includes(str(rawPartner.type, 20)) ? (str(rawPartner.type, 20) as 'wholesale' | 'drop') : null;

  const rawItems = Array.isArray(data.items) ? (data.items as RawItem[]).slice(0, 50) : [];
  if (!rawItems.length) throw new OrderValidationError('Кошик порожній');

  const ids = new Set<string>();
  const handles = new Set<string>();
  for (const it of rawItems) {
    const id = str(it._id) || str(it.productId) || str(it.id);
    if (id && mongoose.Types.ObjectId.isValid(id)) ids.add(id);
    else if (str(it.handle)) handles.add(str(it.handle));
  }

  const products = await Product.find({
    $or: [{ _id: { $in: [...ids] } }, { handle: { $in: [...handles] } }],
  })
    .select('title handle image price inStock brand')
    .lean<{ _id: unknown; title: string; handle: string; image: string; price: number; inStock?: boolean; brand?: string }[]>();

  const byId = new Map(products.map((p) => [String(p._id), p]));
  const byHandle = new Map(products.map((p) => [p.handle, p]));

  const items = rawItems.map((it) => {
    const id = str(it._id) || str(it.productId) || str(it.id);
    const product = byId.get(id) || byHandle.get(str(it.handle));
    if (!product) throw new OrderValidationError('Деякі товари більше недоступні. Оновіть кошик.');
    if (product.inStock === false) {
      throw new OrderValidationError(`«${product.title}» закінчився. Приберіть його з кошика.`);
    }
    const quantity = Math.min(99, Math.max(1, Math.floor(Number(it.quantity) || 1)));
    return {
      _id: String(product._id),
      handle: product.handle,
      title: product.title,
      image: product.image,
      brand: product.brand,
      // Дропшипінг: ціна сайту + сервіс ФОП; решта — ціна сайту з бази
      price: partnerType === 'drop' ? dropPrice(product.price) : product.price,
      ...(partnerType === 'drop' ? { sitePrice: product.price } : {}),
      quantity,
      ...(str(it.variant) ? { variant: str(it.variant, 80) } : {}),
    };
  });

  const subtotal = items.reduce((sum, it) => sum + it.price * it.quantity, 0);

  let partner: OrderPartner | undefined;
  let partnerDiscount = 0;
  if (partnerType) {
    // Партнери платять наперед: карткою або на рахунок ФОП. Промокоди й бали не поєднуються з партнерськими цінами.
    const payVia = str(rawPartner!.payVia, 10) === 'fop' ? 'fop' : 'card';
    if (partnerType === 'wholesale') {
      const usdRate = await partnerUsdRate();
      const tier = tierForUsd(subtotal / usdRate);
      if (!tier) {
        throw new OrderValidationError(
          `Оптове замовлення — від $${WHOLESALE_MIN_USD} (≈ ${Math.ceil(WHOLESALE_MIN_USD * usdRate)} ₴) за цінами сайту`
        );
      }
      partnerDiscount = Math.round((subtotal * tier.discount) / 100);
      partner = { type: 'wholesale', tier: tier.id, tierName: tier.name, discountPercent: tier.discount, discount: partnerDiscount, usdRate, payVia };
    } else {
      const sellerName = str(rawPartner!.sellerName, 80);
      const sellerPhone = normalizeUkrainianPhone(str(rawPartner!.sellerPhone, 30));
      const clientPrepaid = rawPartner!.clientPrepaid === true;
      const codAmount = clientPrepaid ? 0 : Math.floor(Number(rawPartner!.codAmount));
      const card = str(rawPartner!.payoutCard, 40).replace(/\D/g, '');
      if (sellerName.length < 2) throw new OrderValidationError('Вкажіть ваше імʼя як дропшипера');
      if (!sellerPhone) throw new OrderValidationError('Вкажіть ваш номер телефону (дропшипера)');
      if (!clientPrepaid) {
        if (!Number.isFinite(codAmount) || codAmount < subtotal || codAmount > 1_000_000) {
          throw new OrderValidationError(`Ціна для клієнта має бути не менша за дроп-ціну (${subtotal} ₴)`);
        }
        if (!isValidPayoutCard(card)) throw new OrderValidationError('Перевірте номер картки для виплати');
      }
      partner = {
        type: 'drop',
        sellerName,
        sellerPhone,
        ...(clientPrepaid ? {} : { payoutCard: card }),
        codAmount,
        siteSubtotal: items.reduce((sum, it) => sum + (it.sitePrice ?? it.price) * it.quantity, 0),
        payVia,
      };
    }
  }

  // Промокод: знижка рахується лише тут, на сервері
  let promo: { code: string; discount: number; label: string } | undefined;
  if (str(data.promoCode) && !partner) {
    try {
      promo = await checkPromo(data.promoCode, subtotal);
    } catch (e) {
      if (e instanceof PromoError) throw new OrderValidationError(e.message);
      throw e;
    }
  }
  // Оплата балами кешбеку — лише власник номера, у межах ліміту з налаштувань
  let pointsUsed = 0;
  const wantPoints = Math.max(0, Math.floor(Number(data.usePoints) || 0));
  if (wantPoints > 0 && !partner && verifiedPhone && verifiedPhone === phone) {
    pointsUsed = Math.min(wantPoints, await maxRedeemable(phone, subtotal - (promo?.discount ?? 0)));
  }
  const total = subtotal - partnerDiscount - (promo?.discount ?? 0) - pointsUsed;
  // Застосунок раніше надсилав card_online / card_transfer — це теж оплата карткою
  let paymentMethod = ['card', 'card_online', 'card_transfer'].includes(str(data.paymentMethod)) ? 'card' : 'cod';
  const { cardOnlyFrom } = await getStoreSettings();
  if (total >= cardOnlyFrom || partner) paymentMethod = 'card';

  const email = str(data.email, 120);

  // Джерело трафіку (з реклами) — для аналізу, яка реклама приносить замовлення
  const rawUtm = data.utm && typeof data.utm === 'object' ? (data.utm as Record<string, unknown>) : null;
  const utm = rawUtm
    ? Object.fromEntries(
        ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid', 'ttclid', 'landing', 'at']
          .map((k) => [k, str(rawUtm[k], 200)])
          .filter(([, v]) => v)
      )
    : undefined;

  return {
    orderId: str(data.orderId, 40) || str(data.id, 40) || generateOrderId(),
    status: DEFAULT_ORDER_STATUS,
    name,
    lastName,
    phone,
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : undefined,
    comment: str(data.comment, 1000) || undefined,
    city,
    cityRef: str(data.cityRef, 80) || undefined,
    warehouse,
    paymentMethod,
    total,
    ...(promo || pointsUsed || partnerDiscount ? { subtotal } : {}),
    ...(partner ? { partner } : {}),
    ...(promo ? { promo } : {}),
    ...(pointsUsed ? { pointsUsed } : {}),
    items,
    createdAt: new Date().toISOString(),
    ...(utm && Object.keys(utm).length ? { utm } : {}),
  };
}

export type BuiltOrder = Awaited<ReturnType<typeof buildOrderFromPayload>>;

/** Сповіщення в Telegram (без HTTP-ендпоінта, щоб його не можна було спамити ззовні) */
export async function notifyTelegram(order: BuiltOrder) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return;

  const itemsText = order.items
    .map((it, i) => `${i + 1}. ${it.title}${it.variant ? ` (${it.variant})` : ''} — ${it.quantity} × ${it.price}₴ = ${it.quantity * it.price}₴`)
    .join('\n');

  const p = order.partner;
  const payVia = p?.payVia === 'fop' ? 'Рахунок на ФОП (виставити рахунок)' : 'Карткою';
  const partnerLines = !p
    ? []
    : p.type === 'wholesale'
      ? [`🤝 ОПТ · рівень «${p.tierName}» −${p.discountPercent}% (−${p.discount} ₴, курс ${p.usdRate})`, `💳 Передоплата: ${payVia}`]
      : [
          `📦 ДРОПШИПІНГ · дропшипер ${p.sellerName}, ${p.sellerPhone}`,
          `💳 Дропшипер оплачує дроп-ціну ${order.total} ₴: ${payVia}`,
          p.codAmount > 0
            ? `💵 Накладений платіж для клієнта: ${p.codAmount} ₴ → після отримання переказати на картку ${p.payoutCard}`
            : '💵 Без накладеного платежу (клієнт оплатив дропшиперу)',
          '🙈 У посилку не класти наші ціни та візитки',
        ];

  const text = [
    `${p?.type === 'drop' ? '📦' : p ? '🤝' : '🛒'} НОВЕ ${p?.type === 'drop' ? 'ДРОП-' : p ? 'ОПТОВЕ ' : ''}ЗАМОВЛЕННЯ ${order.orderId}`,
    ...partnerLines,
    `👤 ${p?.type === 'drop' ? 'Отримувач: ' : ''}${order.name} ${order.lastName}`,
    `📞 ${order.phone}`,
    order.comment ? `💬 ${order.comment}` : '',
    `📍 ${order.city}`,
    `🏤 ${order.warehouse}`,
    p ? '' : `💳 Оплата: ${order.paymentMethod === 'card' ? 'Карткою' : 'Післяплата'}`,
    order.pointsUsed ? `⭐ Оплачено балами: −${order.pointsUsed} ₴` : '',
    order.promo ? `🏷 Промокод ${order.promo.code}: −${order.promo.discount} ₴` : '',
    `💰 Всього: ${order.total} ₴`,
    order.utm ? `📣 Джерело: ${[order.utm.utm_source, order.utm.utm_campaign, order.utm.utm_content].filter(Boolean).join(' / ') || (order.utm.fbclid ? 'Facebook/Instagram' : order.utm.gclid ? 'Google Ads' : order.utm.ttclid ? 'TikTok' : '—')}` : '',
    '',
    '🧾 Товари:',
    itemsText,
  ]
    .filter((l) => l !== '')
    .join('\n');

  // Кнопки статусу — можна прийняти/відправити замовлення прямо з Telegram
  await sendTelegram(text, orderButtons(order.orderId)).catch((e) => console.error('Telegram notify failed', e));
}
