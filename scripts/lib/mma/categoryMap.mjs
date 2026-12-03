const CABLE_ROOT_SLUGS = new Set(['category-zaryadki-i-kabeli']);

const CABLE_KEYWORDS = [
  'kabel',
  'lightning',
  'type-c',
  'micro-usb',
  'mini-usb',
  'aux',
  'hdmi',
  'magsafe',
];

function categoryFromTitle(title = '') {
  const haystack = title.toLowerCase();

  if (/(^|[^а-яіїєґ])колонк/.test(haystack)) {
    return {
      category: 'Аудіо та відео',
      categorySlug: 'category-audio-i-video',
      subcategorySlug: 'category-portativnie-kolonki',
    };
  }

  if (/(^|[^а-яіїєґ])(навушник|гарнітур)|\b(earbud|headphone)/.test(haystack)) {
    return {
      category: 'Навушники',
      categorySlug: 'category-naushniki',
      subcategorySlug: 'category-naushniki-dlya-telefona',
    };
  }

  return null;
}

export function mapCategories(breadcrumbs = [], title = '') {
  // Категорія з MMA (хлібні крихти) — основне джерело. За назвою вгадуємо лише
  // коли MMA категорію не віддав: інакше ігрові гарнітури/колонки з підсвіткою
  // потрапляли б у «Навушники для телефона» / «Портативні колонки».
  if (!breadcrumbs.length) {
    const titleOverride = categoryFromTitle(title);
    if (titleOverride) return titleOverride;
    return {
      category: 'Корисні аксесуари',
      categorySlug: 'category-poleznie-aksessuari',
      subcategorySlug: 'category-instrumenti',
    };
  }

  const root = breadcrumbs[0];
  const leaf = breadcrumbs[breadcrumbs.length - 1];

  return {
    category: root.name,
    categorySlug: root.slug,
    subcategorySlug: leaf.slug,
  };
}

function categoryHaystack(categorySlug, subcategorySlug, breadcrumbs = []) {
  return [
    categorySlug,
    subcategorySlug,
    ...breadcrumbs.map((b) => b.slug || ''),
  ]
    .join(' ')
    .toLowerCase();
}

export function isCableCategory(categorySlug, subcategorySlug, breadcrumbs = []) {
  if (CABLE_ROOT_SLUGS.has(categorySlug)) return true;
  const haystack = categoryHaystack(categorySlug, subcategorySlug, breadcrumbs);
  return CABLE_KEYWORDS.some((kw) => haystack.includes(kw));
}

/** Захисне скло — +80% */
export function isGlassCategory(
  categorySlug,
  subcategorySlug,
  breadcrumbs = [],
  title = ''
) {
  if (subcategorySlug === 'category-zashtitnie-stekla') return true;

  const haystack = categoryHaystack(categorySlug, subcategorySlug, breadcrumbs);
  if (haystack.includes('zashtitnie-stekla')) return true;

  if (categorySlug !== 'category-zashtita-ekrana' && !haystack.includes('zashtita-ekrana')) {
    return false;
  }

  const normalizedTitle = (title || '').toLowerCase();
  return /\b(захисн\w*\s+скл|захисне\s+скло|tempered\s+glass|screen\s+protector|protective\s+glass)\b/i.test(
    normalizedTitle
  );
}

/** Навушники / гарнітури — мінімум +120% */
export function isHeadphoneCategory(categorySlug, subcategorySlug, breadcrumbs = [], title = '') {
  if (categorySlug === 'category-naushniki') return true;
  const haystack = categoryHaystack(categorySlug, subcategorySlug, breadcrumbs);
  if (/category-naushniki|naushniki/.test(haystack)) return true;
  const t = (title || '').toLowerCase();
  return /(^|[^а-яіїєґ])(навушник|гарнітур)|\b(earbud|earphone|headphone|headset|tws)\b/.test(t);
}

/** Мишки — +50% */
export function isMiceCategory(categorySlug, subcategorySlug, breadcrumbs = []) {
  // Звичайні та ігрові мишки (category-mishi, category-igrovie-mishi)
  if (subcategorySlug === 'category-mishi' || subcategorySlug === 'category-igrovie-mishi') return true;
  const haystack = categoryHaystack(categorySlug, subcategorySlug, breadcrumbs);
  return /category-(igrovie-)?mishi\b/.test(haystack);
}
