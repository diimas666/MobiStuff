import 'server-only';
import mongoose from 'mongoose';
import dbConnect from '@/lib/dbConnect';

/**
 * Ліміти запитів.
 *
 * На Vercel кожен запит може потрапити на інший екземпляр сервера, тож лічильник
 * лише в пам'яті легко обійти (кожен екземпляр рахує окремо). Тому для входу, кодів
 * з SMS, замовлень і форм лічильник зберігається в MongoDB (колекція `ratelimits`,
 * записи видаляються самі через TTL-індекс). Пам'ять лишається як швидкий перший
 * фільтр і як запасний варіант, якщо база тимчасово недоступна.
 */
const COLLECTION = 'ratelimits';
const buckets = new Map<string, { count: number; until: number }>();
let indexReady: Promise<unknown> | null = null;

export function clientIp(req: Request): string {
  return (
    req.headers.get('x-real-ip')?.trim() ||
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown'
  );
}

/** Лише пам'ять інстансу: для частих некритичних запитів (аналітика, чернетка кошика) */
export function memoryRateLimited(req: Request, scope: string, max: number, windowMs: number): boolean {
  return memoryKeyLimited(`${scope}:${clientIp(req)}`, max, windowMs);
}

function memoryKeyLimited(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) if (v.until < now) buckets.delete(k);
  }
  const entry = buckets.get(key);
  if (!entry || entry.until < now) {
    buckets.set(key, { count: 1, until: now + windowMs });
    return false;
  }
  entry.count += 1;
  return entry.count > max;
}

async function collection() {
  await dbConnect();
  const db = mongoose.connection.db;
  if (!db) throw new Error('MongoDB is not connected');
  const col = db.collection<{ _id: string; count: number; expiresAt: Date }>(COLLECTION);
  indexReady ??= col.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }).catch(() => (indexReady = null));
  await indexReady;
  return col;
}

/** Спільний для всіх серверів ліміт за ключем (IP, номер телефону тощо). true — ліміт перевищено */
export async function keyLimited(key: string, max: number, windowMs: number): Promise<boolean> {
  // Швидка відмова без звернення до бази, якщо цей інстанс уже бачив перевищення
  if (memoryKeyLimited(key, max, windowMs)) return true;
  const windowStart = Math.floor(Date.now() / windowMs) * windowMs;
  const id = `${key}:${windowStart}`;
  try {
    const col = await collection();
    const update = { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(windowStart + windowMs) } };
    let doc;
    try {
      doc = await col.findOneAndUpdate({ _id: id }, update, { upsert: true, returnDocument: 'after' });
    } catch (e) {
      // Два одночасні перші запити: другий upsert отримує duplicate key — просто повторюємо
      if ((e as { code?: number })?.code !== 11000) throw e;
      doc = await col.findOneAndUpdate({ _id: id }, update, { upsert: true, returnDocument: 'after' });
    }
    return (doc?.count ?? 0) > max;
  } catch (e) {
    console.error('rateLimit: MongoDB unavailable, using memory only', e);
    return false;
  }
}

/** Спільний ліміт з одного IP. true — ліміт перевищено */
export function rateLimited(req: Request, scope: string, max: number, windowMs: number): Promise<boolean> {
  return keyLimited(`${scope}:${clientIp(req)}`, max, windowMs);
}

/**
 * Одноразовий ключ (посилання входу тощо): true лише при ПЕРШОМУ використанні.
 * Зберігається в базі до `expiresAt`, тож повторно використати його не вийде на жодному сервері.
 */
export async function consumeOnce(key: string, expiresAt: Date): Promise<boolean> {
  const col = await collection();
  try {
    await col.insertOne({ _id: `once:${key}`, count: 1, expiresAt });
    return true;
  } catch (e) {
    if ((e as { code?: number })?.code === 11000) return false;
    throw e;
  }
}
