import { NextResponse } from 'next/server';
import { notifyTelegram } from '@/lib/telegram';
import { sendEmail, emailLayout } from '@/lib/customerNotify';
import { getStoreSettings } from '@/lib/storeSettings';
import { rateLimited } from '@/lib/rateLimit';
import { validateLead } from '@/lib/partnerLead';
import { LEAD_VOLUMES, type LeadType } from '@/data/partnerTerms';

const TYPE_LABEL: Record<LeadType, string> = { wholesale: 'Опт', dropshipping: 'Дропшипінг' };

/** Підписи «Обсягу» з мобільного застосунку 1.3 → варіанти, які приймає сервер */
const APP_VOLUME_ALIASES: Record<string, string> = {
  '$300–1000 на місяць': LEAD_VOLUMES.wholesale[1],
  '$1000–3000 на місяць': LEAD_VOLUMES.wholesale[2],
  'Понад $3000 на місяць': LEAD_VOLUMES.wholesale[3],
  'Понад 20 на день': LEAD_VOLUMES.dropshipping[2],
};

const escHtml = (v: string) =>
  v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

/**
 * Заявка «Стати партнером» (опт / дропшипінг).
 * Дані перевіряються тією ж валідацією, що й у формі, і йдуть менеджеру
 * в Telegram (простий текст, без розмітки) та на пошту магазину (з екрануванням HTML).
 */
export async function POST(req: Request) {
  if (await rateLimited(req, 'partner-lead', 5, 10 * 60 * 1000)) {
    return NextResponse.json({ message: 'Забагато заявок. Спробуйте за кілька хвилин.' }, { status: 429 });
  }
  if (!(req.headers.get('content-type') || '').includes('application/json')) {
    return NextResponse.json({ message: 'Некоректний запит' }, { status: 415 });
  }
  const text = await req.text();
  if (text.length > 20_000) return NextResponse.json({ message: 'Занадто великий запит' }, { status: 413 });

  let body: Record<string, unknown>;
  try {
    const parsed = JSON.parse(text);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error();
    body = parsed;
  } catch {
    return NextResponse.json({ message: 'Некоректні дані' }, { status: 400 });
  }

  // пастка для ботів: робимо вигляд, що все добре
  if (typeof body.website === 'string' && body.website.trim()) return NextResponse.json({ ok: true });

  const type: LeadType = typeof body.type === 'string' && Object.hasOwn(LEAD_VOLUMES, body.type) ? (body.type as LeadType) : 'wholesale';
  const fromApp = body.source === 'app';
  if (typeof body.volume === 'string' && Object.hasOwn(APP_VOLUME_ALIASES, body.volume)) {
    body.volume = APP_VOLUME_ALIASES[body.volume];
  }
  const result = validateLead(body, type);
  if (!result.ok) {
    return NextResponse.json({ message: 'Перевірте поля форми', errors: result.errors }, { status: 422 });
  }
  const d = result.data;

  const rows: [string, string][] = [
    ['Імʼя', d.name],
    ['Телефон', d.phone],
    ['Місто', d.city],
    ['Обсяг', d.volume],
    ['Де продає', d.channel],
    ['Коментар', d.comment],
  ].filter(([, v]) => v) as [string, string][];

  const settings = await getStoreSettings().catch(() => null);
  const to = process.env.PARTNER_LEADS_EMAIL || settings?.email || '';

  const [tg, mail] = await Promise.all([
    notifyTelegram([`🤝 Нова заявка: ${TYPE_LABEL[type]}${fromApp ? ' (з застосунку)' : ''}`, ...rows.map(([k, v]) => `${k}: ${v}`)].join('\n')),
    to
      ? sendEmail(
          to,
          `Нова заявка партнера: ${TYPE_LABEL[type]} — ${d.name}`,
          emailLayout(
            `Заявка: ${escHtml(TYPE_LABEL[type])}`,
            `<table style="width:100%;border-collapse:collapse;font-size:15px">${rows
              .map(
                ([k, v]) =>
                  `<tr><td style="padding:8px 12px 8px 0;color:#6e6e73;vertical-align:top;white-space:nowrap">${escHtml(k)}</td><td style="padding:8px 0;white-space:pre-wrap">${escHtml(v)}</td></tr>`
              )
              .join('')}</table>`
          )
        )
      : Promise.resolve(false),
  ]);

  if (!tg && !mail) {
    console.error('Partner lead was not delivered: Telegram and SMTP are not configured', { type, phone: d.phone });
    return NextResponse.json(
      { message: 'Не вдалося надіслати заявку. Зателефонуйте нам або напишіть у Telegram.' },
      { status: 503 }
    );
  }
  return NextResponse.json({ ok: true });
}
