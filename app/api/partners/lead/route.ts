import { NextResponse } from 'next/server';
import { notifyTelegram } from '@/lib/telegram';
import { rateLimited } from '@/lib/rateLimit';
import { normalizeUkrainianPhone } from '@/lib/phoneUtils';

// Прибираємо керувальні символи та невидимі «bidi»-символи, якими підмінюють текст
const str = (v: unknown, max = 200) =>
  typeof v === 'string'
    ? v
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g, '')
        .trim()
        .slice(0, max)
    : '';

const TYPES: Record<string, string> = {
  wholesale: 'Опт',
  dropshipping: 'Дропшипінг',
};

/** Заявка «Стати партнером» (опт / дропшипінг) — летить менеджеру в Telegram */
export async function POST(req: Request) {
  if (rateLimited(req, 'partner-lead', 5, 10 * 60 * 1000)) {
    return NextResponse.json({ message: 'Забагато заявок. Спробуйте за кілька хвилин.' }, { status: 429 });
  }
  const b = await req.json().catch(() => null);
  if (!b) return NextResponse.json({ message: 'Некоректні дані' }, { status: 400 });

  // honeypot від ботів: поле приховане, людина його не заповнює
  if (str(b.website)) return NextResponse.json({ ok: true });

  const type = TYPES[str(b.type, 20)] ? str(b.type, 20) : 'wholesale';
  const name = str(b.name, 80);
  const phone = normalizeUkrainianPhone(str(b.phone, 30));
  const city = str(b.city, 80);
  const channel = str(b.channel, 120);
  const volume = str(b.volume, 60);
  const comment = str(b.comment, 1000);

  if (name.length < 2) return NextResponse.json({ message: 'Вкажіть імʼя' }, { status: 400 });
  if (!phone) return NextResponse.json({ message: 'Вкажіть коректний номер телефону' }, { status: 400 });

  const source = str(b.source, 10) === 'app' ? ' (з застосунку)' : '';
  const lines = [
    `🤝 Нова заявка: ${TYPES[type]}${source}`,
    `Імʼя: ${name}`,
    `Телефон: ${phone}`,
    city && `Місто: ${city}`,
    channel && `Де продає: ${channel}`,
    volume && `Обсяг: ${volume}`,
    comment && `Коментар: ${comment}`,
  ].filter(Boolean);

  await notifyTelegram(lines.join('\n'));
  return NextResponse.json({ ok: true });
}
