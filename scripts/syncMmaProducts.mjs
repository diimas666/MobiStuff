import dotenv from 'dotenv';
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';
import { MmaClient, mapAvailability } from './lib/mma/client.mjs';
import { mapCategories } from './lib/mma/categoryMap.mjs';
import { applyMarkup, getMarkupPercent, loadUsdRate, retailPriceFor, sourceCurrency } from './lib/mma/pricing.mjs';

const rootDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
dotenv.config({ path: path.join(rootDir, '.env.local'), override: true });
dotenv.config({ path: path.join(rootDir, '.env') });

const ProductSchema = new mongoose.Schema(
  {
    title: String,
    description: String,
    image: String,
    images: [String],
    price: Number,
    oldPrice: Number,
    discountPercent: Number,
    inStock: Boolean,
    isNew: Boolean,
    isFeatured: Boolean,
    handle: { type: String, unique: true },
    category: String,
    categorySlug: String,
    subcategorySlug: String,
    brand: String,
    rating: Number,
    isTrending: Boolean,
    reviewsCount: Number,
    variants: [String],
    tags: [String],
    mmaKey: { type: String, unique: true, sparse: true },
    mmaSlug: String,
    mmaSourcePrice: Number,
    mmaRrp: Number,
    mmaSourceCurrency: String,
    priceManuallyEdited: { type: Boolean, default: false },
    lastSyncedAt: Date,
    // Коли востаннє тягнули повну картку товару (опис, фото, бренд, категорія)
    mmaDetailsSyncedAt: Date,
    // Хлібні крихти MMA: потрібні, щоб рахувати наценку без повторного запиту картки
    mmaBreadcrumbs: [{ _id: false, name: String, slug: String }],
    manualFields: [String],
  },
  { timestamps: true, suppressReservedKeysWarning: true }
);

const Product =
  mongoose.models.SyncProduct ||
  mongoose.model('SyncProduct', ProductSchema, 'products');

const DETAIL_CONCURRENCY = 12;
const CATEGORY_CONCURRENCY = 6;
const DB_BATCH = 500;
/** Повну картку товару оновлюємо раз на тиждень, щодня — лише ціну й наявність */
const DETAILS_REFRESH_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Стабільний «день тижня» для товару: картки оновлюються порціями ~1/7 щодня, а не всі разом */
function refreshSlot(key) {
  let h = 0;
  for (const ch of String(key)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % DETAILS_REFRESH_DAYS;
}

function needsDetails(existing, listing, today) {
  if (process.env.MMA_FULL_DETAILS === '1') return true;
  if (!existing) return true; // новий товар
  if (!existing.mmaDetailsSyncedAt || !existing.mmaBreadcrumbs?.length) return true;
  if (existing.mmaSlug !== listing.translation?.slug) return true; // змінився slug — перевіряємо картку
  const age = Date.now() - new Date(existing.mmaDetailsSyncedAt).getTime();
  if (age > (DETAILS_REFRESH_DAYS + 1) * DAY_MS) return true;
  return refreshSlot(listing.key) === today % DETAILS_REFRESH_DAYS && age > DAY_MS / 2;
}

async function runPool(items, worker, concurrency) {
  const results = [];
  let index = 0;

  async function workerLoop() {
    while (index < items.length) {
      const current = index++;
      results[current] = await worker(items[current], current);
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(concurrency, items.length) }, workerLoop)
  );
  return results;
}

function buildProductDoc(listing, details, client) {
  const breadcrumbs = details?.category?.breadcrumbs || [];
  const slug = details?.translation?.slug || listing.translation?.slug;
  const title = details?.translation?.name || listing.translation?.name;
  const { category, categorySlug, subcategorySlug } = mapCategories(breadcrumbs, title);
  const description = details?.translation?.description || '';
  // Оптова ціна (лише для авторизованого акаунта MMA) і рекомендована роздрібна
  const sourcePrice = listing.productVariantInfo?.price?.minValue || 0;
  const rrp = details?.recommendedRetailPrice || listing.recommendedRetailPrice || 0;
  const sourceOldPrice = listing.productVariantInfo?.price?.minOldValue || null;

  const images = [
    ...client.pickAllImageUrls(details?.images || []),
    ...client.pickAllImageUrls(listing.images?.data || listing.images || []),
  ].filter((url, i, arr) => url && arr.indexOf(url) === i);

  const image = images[0] || '';

  const { price: retailPrice, suspicious } = retailPriceFor(sourcePrice, rrp, {
    categorySlug,
    subcategorySlug,
    breadcrumbs,
    title,
  });
  if (suspicious) {
    console.warn(`\n⚠️  ${title?.slice(0, 50)}: ціна після наценки завелика — взято рекомендовану ${rrp} грн`);
  }
  const retailOldPrice = sourceOldPrice
    ? applyMarkup(sourceOldPrice, {
        categorySlug,
        subcategorySlug,
        breadcrumbs,
        title,
      })
    : undefined;

  const brand = details?.brand?.translation?.seoTitle || undefined;
  const availability =
    details?.availabilityStatus || listing.availabilityStatus;

  return {
    mmaKey: details?.key || listing.key,
    mmaSlug: slug,
    title,
    description,
    image,
    images,
    mmaSourcePrice: sourcePrice > 0 ? sourcePrice : undefined,
    mmaSourceCurrency: sourcePrice > 0 ? sourceCurrency() : undefined,
    mmaRrp: rrp > 0 ? Math.ceil(rrp) : undefined,
    price: retailPrice,
    oldPrice: retailOldPrice,
    inStock: mapAvailability(availability),
    handle: slug,
    category,
    categorySlug,
    subcategorySlug,
    brand,
    isNew: listing.novelty || false,
    tags: [brand, category].filter(Boolean),
    lastSyncedAt: new Date(),
    mmaDetailsSyncedAt: new Date(),
    mmaBreadcrumbs: breadcrumbs.map((b) => ({ name: b.name, slug: b.slug })),
  };
}

/**
 * Швидке оновлення без запиту картки: ціна, наявність, назва, РРЦ.
 * Категорію для наценки беремо зі збережених хлібних крихт — результат той самий,
 * що й при повній синхронізації.
 */
function buildQuickUpdate(listing, existing) {
  const breadcrumbs = existing.mmaBreadcrumbs?.map((b) => ({ name: b.name, slug: b.slug })) || [];
  const title = listing.translation?.name || existing.title;
  const { categorySlug, subcategorySlug } = mapCategories(breadcrumbs, title);
  const ctx = { categorySlug, subcategorySlug, breadcrumbs, title };

  const sourcePrice = listing.productVariantInfo?.price?.minValue || 0;
  const rrp = listing.recommendedRetailPrice || existing.mmaRrp || 0;
  const sourceOldPrice = listing.productVariantInfo?.price?.minOldValue || null;
  const { price } = retailPriceFor(sourcePrice, rrp, ctx);

  return {
    mmaKey: listing.key,
    title,
    price,
    oldPrice: sourceOldPrice ? applyMarkup(sourceOldPrice, ctx) : undefined,
    inStock: mapAvailability(listing.availabilityStatus),
    mmaSourcePrice: sourcePrice > 0 ? sourcePrice : undefined,
    mmaSourceCurrency: sourcePrice > 0 ? sourceCurrency() : undefined,
    mmaRrp: rrp > 0 ? Math.ceil(rrp) : undefined,
    isNew: listing.novelty || false,
    lastSyncedAt: new Date(),
  };
}

/** Прибирає з оновлення поля, змінені вручну в адмінці, і ручну ціну */
function protectManual(update, existing) {
  if (existing.priceManuallyEdited || !update.price) {
    delete update.price;
    delete update.oldPrice;
  }
  // Не перезаписуємо те, що змінили вручну в адмінці (назва, опис, фото, позначки…)
  for (const field of existing.manualFields ?? []) {
    delete update[field];
    if (field === 'categorySlug') {
      delete update.category;
      delete update.subcategorySlug;
    }
  }
  // undefined у $set Mongo зберіг би як null — прибираємо
  for (const k of Object.keys(update)) if (update[k] === undefined) delete update[k];
  return update;
}

/** Операція для bulkWrite замість findOne + updateOne на кожен товар */
function upsertOp(doc, existing, quick) {
  if (!existing) {
    if (!doc.price) {
      doc.price = 1;
      console.warn(`⚠️  ${doc.mmaKey}: цена неизвестна (добавьте MMA_LOGIN в .env.local)`);
    }
    return { action: 'created', op: { insertOne: { document: doc } } };
  }

  const { mmaKey, ...rest } = doc;
  let update;
  if (quick) {
    update = rest;
  } else {
    update = {
      title: doc.title,
      description: doc.description,
      image: doc.image,
      images: doc.images,
      inStock: doc.inStock,
      category: doc.category,
      categorySlug: doc.categorySlug,
      subcategorySlug: doc.subcategorySlug,
      brand: doc.brand,
      mmaSlug: doc.mmaSlug,
      mmaSourcePrice: doc.mmaSourcePrice,
      mmaSourceCurrency: doc.mmaSourceCurrency,
      mmaRrp: doc.mmaRrp,
      isNew: doc.isNew,
      tags: doc.tags,
      lastSyncedAt: doc.lastSyncedAt,
      mmaDetailsSyncedAt: doc.mmaDetailsSyncedAt,
      mmaBreadcrumbs: doc.mmaBreadcrumbs,
      price: doc.price,
      oldPrice: doc.oldPrice,
    };
  }
  const clearOldPrice = 'price' in update && update.oldPrice === undefined;
  protectManual(update, existing);
  // Акція в MMA закінчилась — прибираємо закреслену ціну
  const mongoUpdate = { $set: update };
  if (clearOldPrice && 'price' in update) mongoUpdate.$unset = { oldPrice: '' };
  return {
    action: 'updated',
    op: { updateOne: { filter: { _id: existing._id }, update: mongoUpdate } },
  };
}

/** Пише накопичені операції пачками; помилки окремих товарів не зупиняють решту */
async function flushOps(ops, stats) {
  while (ops.length) {
    const batch = ops.splice(0, DB_BATCH);
    try {
      await Product.bulkWrite(batch, { ordered: false });
    } catch (err) {
      const failed = err?.writeErrors?.length ?? (Array.isArray(err?.result?.getWriteErrors?.()) ? err.result.getWriteErrors().length : null);
      if (failed == null) throw err;
      stats.errors += failed;
      console.warn(`\n❌ Помилок запису в пачці: ${failed} (${err.writeErrors?.[0]?.errmsg ?? err.message})`);
    }
  }
}

async function main() {
  // SYNC_MONGODB_URI — щоб прогнати синхронізацію на тестовій базі
  const uri = process.env.SYNC_MONGODB_URI || process.env.MONGODB_URI;
  if (!uri) {
    console.error('❌ MONGODB_URI не найден в .env.local');
    process.exit(1);
  }

  const client = new MmaClient({
    login: process.env.MMA_LOGIN,
    password: process.env.MMA_PASSWORD,
    delayMs: Number(process.env.MMA_REQUEST_DELAY_MS || 100),
  });

  const categoryFilter = process.env.MMA_CATEGORY_SLUG;
  const productLimit = Number(process.env.MMA_SYNC_LIMIT || 0);
  const isFullSync = !categoryFilter && productLimit === 0;

  console.log('🔄 Синхронизация ассортимента MMA → MobiStuff');
  console.log(`   Наценка: ступінчаста від опту (кабелі/навушники мін. +120%), ціна на рівні РРЦ (як ринок)`);
  const { rate, source } = await loadUsdRate();
  console.log(`   Курс $: ${rate} ₴ (джерело: ${source})`);
  console.log(`   Оптові ціни MMA у: ${sourceCurrency()}`);
  console.log(`   Фото: URL с cdn.mma.ua`);
  console.log(`   Ручные цены в админке не перезаписываются\n`);

  await mongoose.connect(uri);
  await client.authenticate();

  const roots = await client.getRootCategories();
  let categorySlugs = client.collectCategorySlugs(roots);
  if (categoryFilter) {
    categorySlugs = categorySlugs.filter((s) => s === categoryFilter);
  }

  console.log(`📂 Категорий MMA: ${categorySlugs.length}`);

  const productMap = new Map();
  const startedAt = Date.now();
  let doneCategories = 0;

  // Категорії тягнемо паралельно (раніше — по одній)
  await runPool(
    categorySlugs,
    async (slug) => {
      try {
        const products = await client.fetchAllCategoryProducts(slug);
        for (const p of products) {
          if (p.key) productMap.set(p.key, p);
        }
      } catch (err) {
        console.warn(`\n⚠️  Ошибка категории ${slug}: ${err.message}`);
      }
      doneCategories++;
      process.stdout.write(`\r📦 Категорий загружено ${doneCategories}/${categorySlugs.length}`);
    },
    CATEGORY_CONCURRENCY
  );

  console.log(`\n✅ Уникальных товаров: ${productMap.size} (${Math.round((Date.now() - startedAt) / 1000)} с)`);

  let listings = [...productMap.values()].filter((l) => l.key && l.translation?.slug);
  if (productLimit > 0) listings = listings.slice(0, productLimit);

  // Один запит замість findOne на кожен товар
  const existingList = await Product.find(
    { mmaKey: { $in: listings.map((l) => l.key) } },
    { mmaKey: 1, mmaSlug: 1, title: 1, mmaRrp: 1, priceManuallyEdited: 1, manualFields: 1, mmaDetailsSyncedAt: 1, mmaBreadcrumbs: 1 }
  ).lean();
  const existingByKey = new Map(existingList.map((p) => [p.mmaKey, p]));

  const today = Math.floor(Date.now() / DAY_MS);
  const detailListings = listings.filter((l) => needsDetails(existingByKey.get(l.key), l, today));
  const detailSet = new Set(detailListings);
  const quickListings = listings.filter((l) => !detailSet.has(l));
  console.log(`   Повна картка: ${detailListings.length}, лише ціна/наявність: ${quickListings.length}`);

  const seenKeys = new Set();
  const stats = { created: 0, updated: 0, skipped: 0, errors: 0 };
  const ops = [];

  for (const listing of quickListings) {
    const existing = existingByKey.get(listing.key);
    const { action, op } = upsertOp(buildQuickUpdate(listing, existing), existing, true);
    seenKeys.add(listing.key);
    stats[action]++;
    ops.push(op);
  }
  await flushOps(ops, stats);

  await runPool(
    detailListings,
    async (listing) => {
      try {
        const details = await client.fetchProductDetails(listing.translation.slug);
        const doc = buildProductDoc(listing, details, client);
        seenKeys.add(doc.mmaKey);

        const existing = existingByKey.get(doc.mmaKey);
        const { action, op } = upsertOp(doc, existing, false);
        stats[action]++;
        ops.push(op);
        if (ops.length >= DB_BATCH) await flushOps(ops, stats);

        if (stats.created + stats.updated <= 3) {
          const markup = getMarkupPercent(doc.categorySlug, doc.subcategorySlug, details?.category?.breadcrumbs, doc.title);
          console.log(`\n   ${action}: ${doc.title?.slice(0, 50)} | ${doc.price || '?'} грн (+${markup}%)`);
        }
      } catch (err) {
        // Картку не отримали, але товар є в лістингу — оновлюємо хоча б ціну й наявність
        const existing = existingByKey.get(listing.key);
        if (existing?.mmaBreadcrumbs?.length) {
          const { op } = upsertOp(buildQuickUpdate(listing, existing), existing, true);
          ops.push(op);
          seenKeys.add(listing.key);
          stats.updated++;
        } else {
          stats.errors++;
          if (existing) seenKeys.add(listing.key); // не знімаємо з наявності через збій запиту
        }
        console.warn(`\n❌ ${listing.key}: ${err.message}`);
      }
    },
    DETAIL_CONCURRENCY
  );
  await flushOps(ops, stats);

  let stale = { modifiedCount: 0 };
  let legacy = { modifiedCount: 0 };
  // Захист від часткової відповіді MMA: не знімаємо товари з наявності,
  // якщо цього разу отримали менше половини відомих нам позицій
  const knownMma = await Product.countDocuments({ mmaKey: { $exists: true } });
  const trustworthy = seenKeys.size > 0 && seenKeys.size >= knownMma * 0.5;
  if (isFullSync && !trustworthy) {
    console.warn(`\n⚠️  Отримано лише ${seenKeys.size} з ${knownMma} товарів — наявність не знімаю`);
  }
  if (isFullSync && trustworthy) {
    stale = await Product.updateMany(
      {
        mmaKey: { $exists: true, $nin: [...seenKeys] },
        manualFields: { $ne: 'inStock' },
      },
      { $set: { inStock: false, lastSyncedAt: new Date() } }
    );
    // Старі товари без привʼязки до MMA (давній імпорт): наявність ніхто не оновлює,
    // тож вони вічно «в наявності». Знімаємо, якщо наявність не виставлена вручну в адмінці.
    legacy = await Product.updateMany(
      { mmaKey: { $exists: false }, inStock: { $ne: false }, manualFields: { $ne: 'inStock' } },
      { $set: { inStock: false } }
    );
  }

  console.log('\n\n📊 Итог синхронизации:');
  console.log(`   Создано:     ${stats.created}`);
  console.log(`   Обновлено:   ${stats.updated}`);
  console.log(`   Пропущено:   ${stats.skipped}`);
  console.log(`   Ошибок:      ${stats.errors}`);
  console.log(`   Снято с наличия (нет в MMA): ${stale.modifiedCount}`);
  console.log(`   Снято старых товаров без MMA: ${legacy.modifiedCount}`);
  const minutes = ((Date.now() - startedAt) / 60000).toFixed(1);
  console.log(`   Время: ${minutes} мин`);

  const inStockNow = await Product.countDocuments({ inStock: true });
  await mongoose.disconnect();
  await notifyTelegram(
    `🔄 Синхронізація MMA${isFullSync && !trustworthy ? ' ⚠️ неповна' : ''}\n` +
      `Оновлено: ${stats.updated}, нових: ${stats.created}, помилок: ${stats.errors}\n` +
      `Знято з наявності: ${stale.modifiedCount + legacy.modifiedCount}\n` +
      `Зараз в наявності: ${inStockNow}\n` +
      `Час: ${minutes} хв`
  );
  console.log('\n✅ Готово!');
}

async function notifyTelegram(text) {
  const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_CHAT_ID: chat } = process.env;
  if (!token || !chat || process.env.SYNC_NOTIFY === '0') return;
  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chat, text }),
      signal: AbortSignal.timeout(8000),
    });
  } catch {}
}

main().catch(async (err) => {
  console.error('❌ Критическая ошибка:', err);
  await notifyTelegram(`❌ Синхронізація MMA впала: ${err?.message ?? err}`);
  process.exit(1);
});
