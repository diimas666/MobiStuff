/**
 * Перевірка й очищення введення в партнерських формах.
 * Сервер перевіряє все повторно — тут швидка підказка користувачу і захист від сміття:
 * прибираємо керувальні / невидимі символи, теги, обмежуємо довжину.
 */

const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F​-‏‪-‮⁠-⁩﻿]/g;

/** Очищає довільний текст: без керувальних символів, тегів і зайвих пробілів */
export function sanitizeText(value: string, max = 200, { multiline = false } = {}): string {
  let s = String(value ?? '').replace(CONTROL_CHARS, '');
  // Теги та кутові дужки не потрібні в жодному полі заявки
  s = s.replace(/<[^>]*>?/g, '').replace(/[<>]/g, '');
  s = multiline ? s.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n') : s.replace(/\s+/g, ' ');
  return s.trim().slice(0, max);
}

/** Чи схожий текст на спробу ін'єкції (скрипт, обробник подій, шаблон, оператор Mongo) */
export function looksMalicious(value: string): boolean {
  return /<\s*\/?\s*(script|iframe|img|svg|object|embed|style|link|meta)\b|javascript:|data:text\/html|on\w+\s*=|\$\{|\{\{|\$where|\$ne\b|\$gt\b/i.test(
    value,
  );
}

export function validatePersonName(value: string): string | undefined {
  const s = sanitizeText(value, 80);
  if (s.length < 2) return "Вкажіть ім'я (мінімум 2 символи)";
  if (!/^[\p{L}\s'’ʼ.-]+$/u.test(s)) return "Ім'я може містити лише літери";
  return undefined;
}

/** Український номер → +380XXXXXXXXX або null */
export function normalizeUaPhone(value: string): string | null {
  let d = String(value ?? '').replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('380')) {
    /* ok */
  } else if (d.length === 11 && d.startsWith('80')) d = `3${d}`;
  else if (d.length === 10 && d.startsWith('0')) d = `38${d}`;
  else if (d.length === 9) d = `380${d}`;
  else return null;
  return /^380\d{9}$/.test(d) ? `+${d}` : null;
}

export function validateUaPhone(value: string): string | undefined {
  if (!String(value ?? '').replace(/\D/g, '')) return 'Введіть номер телефону';
  return normalizeUaPhone(value) ? undefined : 'Формат: +380 XX XXX XX XX';
}

export function validateFreeText(value: string, label: string, max: number): string | undefined {
  if (looksMalicious(value)) return `${label}: недопустимі символи`;
  if (value.length > max) return `${label}: не більше ${max} символів`;
  return undefined;
}

/** Номер картки: лише цифри, групи по 4 */
export function formatCardInput(value: string): string {
  return String(value ?? '')
    .replace(/\D/g, '')
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function isValidCardNumber(value: string): boolean {
  const digits = String(value ?? '').replace(/\D/g, '');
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

export function validateCard(value: string): string | undefined {
  const digits = String(value ?? '').replace(/\D/g, '');
  if (!digits) return 'Вкажіть картку для виплати';
  if (digits.length !== 16) return 'Номер картки — 16 цифр';
  return isValidCardNumber(digits) ? undefined : 'Перевірте номер картки';
}

/** Ціле число гривень з поля вводу (без копійок, пробілів і літер) */
export function parseMoneyInput(value: string): number {
  // Копійки відкидаємо: «1299,50» → 1299
  const digits = String(value ?? '').split(/[.,]/)[0].replace(/\D/g, '').slice(0, 7);
  return digits ? Number(digits) : 0;
}

export type LeadForm = {
  name: string;
  phone: string;
  city: string;
  channel: string;
  volume: string;
  comment: string;
};

export type LeadErrors = Partial<Record<keyof LeadForm, string>>;

export function validateLead(form: LeadForm): LeadErrors {
  const e: LeadErrors = {};
  const nameErr = validatePersonName(form.name);
  if (nameErr) e.name = nameErr;
  const phoneErr = validateUaPhone(form.phone);
  if (phoneErr) e.phone = phoneErr;
  const city = validateFreeText(form.city, 'Місто', 80);
  if (city) e.city = city;
  else if (form.city.trim() && !/^[\p{L}\s'’ʼ.,()-]+$/u.test(form.city.trim())) e.city = 'Місто: лише літери';
  const channel = validateFreeText(form.channel, 'Канал продажу', 120);
  if (channel) e.channel = channel;
  const comment = validateFreeText(form.comment, 'Коментар', 1000);
  if (comment) e.comment = comment;
  return e;
}

/** Чисті дані для відправки на сервер */
export function sanitizeLead(form: LeadForm) {
  return {
    name: sanitizeText(form.name, 80),
    phone: normalizeUaPhone(form.phone) ?? '',
    city: sanitizeText(form.city, 80),
    channel: sanitizeText(form.channel, 120),
    volume: sanitizeText(form.volume, 60),
    comment: sanitizeText(form.comment, 1000, { multiline: true }),
  };
}
