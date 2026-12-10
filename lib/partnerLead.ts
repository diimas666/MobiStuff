import { normalizeUkrainianPhone } from '@/lib/phoneUtils';
import { LEAD_VOLUMES, type LeadType } from '@/data/partnerTerms';

/**
 * Валідація заявки партнера — одна для форми й для API.
 * Поля чистяться від керівних і невидимих символів, а символи розмітки (< > { } ` \)
 * та конструкції на кшталт «javascript:» чи «onload=» не приймаються взагалі,
 * тож вставити скрипт чи HTML у заявку неможливо.
 */

export type LeadInput = {
  name: string;
  phone: string;
  city: string;
  volume: string;
  channel: string;
  comment: string;
};
export type LeadField = keyof LeadInput;
export type LeadErrors = Partial<Record<LeadField, string>>;

export const LEAD_LIMITS = { name: 60, city: 60, channel: 120, comment: 1000 } as const;
export const LEAD_FIELDS: LeadField[] = ['name', 'phone', 'city', 'volume', 'channel', 'comment'];

const FORBIDDEN = /[<>{}`\\]/;
const SUSPICIOUS = /(javascript|vbscript|data)\s*:|\bon[a-z]+\s*=|&#|%3c/i;
const NAME_RE = /^\p{L}[\p{L}\s'’ʼ.-]*$/u;
const CITY_RE = /^\p{L}[\p{L}\s'’ʼ.,()-]*$/u;
// керівні символи, невидимі символи й перемикачі напрямку тексту
 
const INVISIBLE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F​-‏‪-‮⁠-⁯﻿]/g;

/** Прибирає керівні й невидимі символи та зайві пробіли */
export function cleanText(v: unknown, max: number, multiline = false): string {
  if (typeof v !== 'string') return '';
  let s = v.normalize('NFC').replace(INVISIBLE, '');
  s = multiline
    ? s.replace(/\r\n?/g, '\n').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n')
    : s.replace(/\s+/g, ' ');
  return s.trim().slice(0, max);
}

const unsafe = (s: string) => FORBIDDEN.test(s) || SUSPICIOUS.test(s);
const UNSAFE_MSG = 'Недопустимі символи або код у тексті';

export function validateField(field: LeadField, raw: string, type: LeadType): string | undefined {
  switch (field) {
    case 'name': {
      const v = cleanText(raw, 500);
      if (!v) return 'Вкажіть імʼя';
      if (v.length < 2) return 'Імʼя занадто коротке';
      if (v.length > LEAD_LIMITS.name) return `Не більше ${LEAD_LIMITS.name} символів`;
      if (!NAME_RE.test(v)) return 'Тільки літери, пробіл, дефіс і апостроф';
      return;
    }
    case 'phone': {
      if (!raw.trim()) return 'Вкажіть номер телефону';
      if (raw.length > 30) return 'Номер у форматі +380 (XX) XXX XX XX';
      return normalizeUkrainianPhone(raw) ? undefined : 'Номер у форматі +380 (XX) XXX XX XX';
    }
    case 'city': {
      const v = cleanText(raw, 500);
      if (!v) return;
      if (v.length < 2) return 'Назва занадто коротка';
      if (v.length > LEAD_LIMITS.city) return `Не більше ${LEAD_LIMITS.city} символів`;
      if (!CITY_RE.test(v)) return 'Тільки літери, пробіл і дефіс';
      return;
    }
    case 'volume': {
      if (!raw) return;
      return (LEAD_VOLUMES[type] as readonly string[]).includes(raw) ? undefined : 'Оберіть варіант зі списку';
    }
    case 'channel': {
      const v = cleanText(raw, 1000);
      if (v.length > LEAD_LIMITS.channel) return `Не більше ${LEAD_LIMITS.channel} символів`;
      if (unsafe(v)) return UNSAFE_MSG;
      return;
    }
    case 'comment': {
      const v = cleanText(raw, 10000, true);
      if (v.length > LEAD_LIMITS.comment) return `Не більше ${LEAD_LIMITS.comment} символів`;
      if (unsafe(v)) return UNSAFE_MSG;
      return;
    }
  }
}

/** Перевіряє всю заявку. Повертає або помилки, або чисті дані з нормалізованим телефоном */
export function validateLead(
  body: Record<string, unknown>,
  type: LeadType
): { ok: false; errors: LeadErrors } | { ok: true; data: LeadInput } {
  const raw = Object.fromEntries(
    LEAD_FIELDS.map((f) => [f, typeof body[f] === 'string' ? (body[f] as string).slice(0, 10000) : ''])
  ) as LeadInput;
  const errors: LeadErrors = {};
  for (const f of LEAD_FIELDS) {
    const e = validateField(f, raw[f], type);
    if (e) errors[f] = e;
  }
  if (Object.keys(errors).length) return { ok: false, errors };
  return {
    ok: true,
    data: {
      name: cleanText(raw.name, LEAD_LIMITS.name),
      phone: normalizeUkrainianPhone(raw.phone) as string,
      city: cleanText(raw.city, LEAD_LIMITS.city),
      volume: raw.volume,
      channel: cleanText(raw.channel, LEAD_LIMITS.channel),
      comment: cleanText(raw.comment, LEAD_LIMITS.comment, true),
    },
  };
}

/** Маска телефону під час введення: +380 (XX) XXX XX XX */
export function formatPhoneInput(value: string): string {
  const all = value.replace(/\D/g, '');
  if (!all) return value.includes('+') ? '+' : '';
  // користувач ще набирає або стирає код країни — не заважаємо
  if (all.length <= 3 && '380'.startsWith(all)) return `+${all}`;
  let d = all;
  if (d.startsWith('380')) d = d.slice(3);
  else if (d.startsWith('80')) d = d.slice(2);
  // після автопрефікса «+380 » людина могла ввести 0XX… або вставити повний +380…
  if (d.startsWith('380') && d.length > 9) d = d.slice(3);
  if (d.startsWith('0')) d = d.slice(1);
  d = d.slice(0, 9);
  if (!d) return all;
  let out = `+380 (${d.slice(0, 2)}`;
  if (d.length >= 2) out += ')';
  if (d.length > 2) out += ` ${d.slice(2, 5)}`;
  if (d.length > 5) out += ` ${d.slice(5, 7)}`;
  if (d.length > 7) out += ` ${d.slice(7, 9)}`;
  return out;
}
