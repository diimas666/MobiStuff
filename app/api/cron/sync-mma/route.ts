import { NextResponse } from 'next/server';
import { timingSafeEqual } from 'crypto';
import { checkAdminAuth } from '@/lib/adminAuth';
import { dispatchWorkflow, kyivNow } from '@/lib/githubDispatch';

export const dynamic = 'force-dynamic';

/** Година запуску синхронізації за Києвом */
const SYNC_HOUR_KYIV = 6;

function isCron(req: Request) {
  const secret = process.env.CRON_SECRET || '';
  const auth = req.headers.get('authorization') || '';
  const expected = `Bearer ${secret}`;
  return Boolean(secret) && auth.length === expected.length && timingSafeEqual(Buffer.from(auth), Buffer.from(expected));
}

/**
 * Vercel Cron викликає маршрут двічі на добу: о 03:00 і 04:00 UTC.
 * Запускаємо синхронізацію лише той раз, коли в Києві 6-та година:
 * влітку (UTC+3) це 03:00 UTC, взимку (UTC+2) — 04:00 UTC.
 */
export async function GET(req: Request) {
  if (!isCron(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { hour } = kyivNow();
  if (hour !== SYNC_HOUR_KYIV) {
    return NextResponse.json({ skipped: true, kyivHour: hour });
  }
  return run();
}

/** Кнопка «Запустити зараз» в адмінці */
export async function POST(req: Request) {
  if (!checkAdminAuth(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return run();
}

async function run() {
  try {
    await dispatchWorkflow('sync-mma.yml');
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('sync-mma dispatch failed', e);
    const message = e instanceof Error ? e.message : 'Помилка';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
