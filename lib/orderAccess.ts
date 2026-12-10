import { createHmac, timingSafeEqual } from 'crypto';

/**
 * Доступ до історії замовлень за номером телефону.
 *
 * Після успішного оформлення сервер видає клієнту підписаний ключ до номера
 * (HMAC від номера). Без цього ключа список замовлень не віддається — знаючи
 * чужий номер, переглянути чужі замовлення неможливо.
 *
 * Секрет: ORDER_ACCESS_SECRET (окремий), інакше похідний від ADMIN_SECRET.
 * Зміна секрету анулює всі видані ключі (клієнти отримають нові з наступним замовленням).
 */
function secret(): string {
  const own = process.env.ORDER_ACCESS_SECRET;
  if (own) return own;
  const admin = process.env.ADMIN_SECRET;
  if (!admin) return '';
  return createHmac('sha256', 'mobistuff-order-access').update(admin).digest('hex');
}

/** Новий ключ діє 180 днів: після цього історію відкриває лише новий код з SMS */
export const ORDER_ACCESS_TTL_DAYS = 180;
/**
 * Старі безстрокові ключі (v1), видані до появи терміну дії, приймаємо до цієї дати,
 * щоб користувачі застосунку не втратили історію одразу після оновлення сервера.
 */
const LEGACY_V1_UNTIL = Date.parse('2027-06-01T00:00:00Z');

const safeEq = (a: string, b: string) => {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
};

export function createOrderAccessToken(normalizedPhone: string, ttlDays = ORDER_ACCESS_TTL_DAYS): string | null {
  const key = secret();
  if (!key || !normalizedPhone) return null;
  const exp = Math.floor(Date.now() / 1000) + ttlDays * 24 * 60 * 60;
  const sig = createHmac('sha256', key).update(`orders:${normalizedPhone}:${exp}`).digest('base64url');
  return `v2.${exp}.${sig}`;
}

export function verifyOrderAccessToken(normalizedPhone: string, token: unknown): boolean {
  if (typeof token !== 'string' || token.length > 200) return false;
  const key = secret();
  if (!key || !normalizedPhone) return false;
  const parts = token.split('.');
  if (parts[0] === 'v2' && parts.length === 3) {
    const exp = Number(parts[1]);
    if (!Number.isInteger(exp) || exp * 1000 < Date.now()) return false;
    const expected = createHmac('sha256', key).update(`orders:${normalizedPhone}:${exp}`).digest('base64url');
    return safeEq(parts[2], expected);
  }
  if (parts[0] === 'v1' && parts.length === 2 && Date.now() < LEGACY_V1_UNTIL) {
    const expected = createHmac('sha256', key).update(`orders:${normalizedPhone}`).digest('base64url');
    return safeEq(parts[1], expected);
  }
  return false;
}

/** Хеш одноразового коду (сам код ніде не зберігається) */
export function hashOtp(normalizedPhone: string, code: string): string {
  return createHmac('sha256', `otp:${secret()}`).update(`${normalizedPhone}:${code}`).digest('base64url');
}

export function otpMatches(normalizedPhone: string, code: string, hash: string): boolean {
  const a = Buffer.from(hashOtp(normalizedPhone, code));
  const b = Buffer.from(hash);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Ключ до ОДНОГО замовлення (видається тому, хто його оформив).
 * Не відкриває історію номера — для цього потрібен код з SMS.
 */
export function createOrderToken(orderId: string, normalizedPhone: string): string | null {
  const key = secret();
  if (!key || !orderId) return null;
  return `o1.${createHmac('sha256', key).update(`order:${orderId}:${normalizedPhone}`).digest('base64url')}`;
}

export function verifyOrderToken(orderId: string, normalizedPhone: string, token: unknown): boolean {
  if (typeof token !== 'string' || token.length > 200) return false;
  const expected = createOrderToken(orderId, normalizedPhone);
  if (!expected) return false;
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
