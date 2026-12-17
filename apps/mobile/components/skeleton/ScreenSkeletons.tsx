import { Dimensions, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProductImage } from '../ProductImage';
import { spacing } from '../../constants/theme';
import { useThemedStyles } from '../../hooks/useThemedStyles';
import { formatPrice, type HomeProduct } from '../../types/catalog';
import { SkeletonBlock, SkeletonContainer, SkeletonLines } from './Skeleton';

const { width: screenWidth } = Dimensions.get('window');

/** Ширина картки в сітці 2 колонки — так само рахує CategoryScreen/FavoritesScreen */
export const GRID_GAP = 12;
export const GRID_CARD_WIDTH = (screenWidth - spacing.screen * 2 - GRID_GAP) / 2;

/* ------------------------------------------------------------------ */
/* Базові шматки                                                       */
/* ------------------------------------------------------------------ */

/** Заглушка картки товару — та сама геометрія, що й RelatedProductCard */
export function ProductCardSkeleton({ width = 164 }: { width?: number }) {
  const { styles } = useThemedStyles(c => ({
    card: { borderRadius: 22, backgroundColor: c.card, padding: 10, paddingBottom: 12 },
    title: { marginTop: 10, paddingHorizontal: 2, minHeight: 38, justifyContent: 'center' },
    footer: { marginTop: 8, paddingHorizontal: 2, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  }));
  const imageSize = width - 20;

  return (
    <View style={[styles.card, { width }]}>
      <SkeletonBlock width={imageSize} height={imageSize} radius={16} />
      <View style={styles.title}>
        <SkeletonLines lines={2} lineHeight={12} gap={7} lastLineWidth="65%" />
      </View>
      <View style={styles.footer}>
        <SkeletonBlock width={width * 0.38} height={18} radius={6} />
        <SkeletonBlock circle={36} />
      </View>
    </View>
  );
}

/** Заголовок секції: велика назва + підзаголовок */
export function SectionHeaderSkeleton({ withSubtitle = true, withAction = false }: { withSubtitle?: boolean; withAction?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 14 }}>
      <View style={{ flex: 1, gap: 8 }}>
        <SkeletonBlock width={150} height={24} radius={8} />
        {withSubtitle ? <SkeletonBlock width="70%" height={13} radius={6} /> : null}
      </View>
      {withAction ? <SkeletonBlock width={44} height={16} radius={6} /> : null}
    </View>
  );
}

/** Горизонтальна стрічка карток товарів (Популярне, Схожі товари) */
export function ProductRowSkeleton({ count = 3, width = 164 }: { count?: number; width?: number }) {
  return (
    <ScrollView horizontal scrollEnabled={false} showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
      {Array.from({ length: count }, (_, index) => (
        <ProductCardSkeleton key={index} width={width} />
      ))}
    </ScrollView>
  );
}

/** Сітка карток у 2 колонки (каталог, обране, переглянуті) */
export function ProductGridSkeleton({ count = 6, cardWidth = GRID_CARD_WIDTH }: { count?: number; cardWidth?: number }) {
  const rows = Math.ceil(count / 2);
  return (
    <View style={{ gap: GRID_GAP }}>
      {Array.from({ length: rows }, (_, row) => (
        <View key={row} style={{ flexDirection: 'row', gap: GRID_GAP }}>
          <ProductCardSkeleton width={cardWidth} />
          <ProductCardSkeleton width={cardWidth} />
        </View>
      ))}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Головна                                                             */
/* ------------------------------------------------------------------ */

/**
 * Скелетон головної під шапкою і пошуком (їх показуємо справжніми одразу):
 * великий банер «Хіт продажу», категорії, «Популярне», бренди.
 */
export function HomeContentSkeleton() {
  const { styles } = useThemedStyles(c => ({
    section: { marginBottom: 32 },
    slide: { borderRadius: 28, backgroundColor: c.card, overflow: 'hidden' },
    slideImage: { height: 210, alignItems: 'center', justifyContent: 'center' },
    slideBody: { paddingHorizontal: 20, paddingTop: 4, paddingBottom: 20, gap: 10 },
    slideRow: { marginTop: 4, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 12 },
    categoryRow: { flexDirection: 'row', gap: 10 },
    categoryLabel: { marginTop: 8, alignItems: 'center' },
    brandRow: { flexDirection: 'row', gap: 10 },
  }));

  return (
    <SkeletonContainer testID="skeleton-home" label="Завантаження головної">
      {/* Банер «Хіт продажу» */}
      <View style={styles.section}>
        <View style={styles.slide}>
          <View style={styles.slideImage}>
            <SkeletonBlock width={170} height={170} radius={24} />
          </View>
          <View style={styles.slideBody}>
            <SkeletonBlock width={96} height={13} radius={6} />
            <SkeletonLines lines={2} lineHeight={20} gap={8} lastLineWidth="55%" />
            <View style={styles.slideRow}>
              <SkeletonBlock width={110} height={22} radius={8} />
              <SkeletonBlock width={96} height={40} radius={20} />
            </View>
          </View>
        </View>
        <View style={styles.dots}>
          <SkeletonBlock width={18} height={6} radius={3} />
          <SkeletonBlock circle={6} />
          <SkeletonBlock circle={6} />
          <SkeletonBlock circle={6} />
        </View>
      </View>

      {/* Категорії */}
      <View style={styles.section}>
        <SectionHeaderSkeleton withSubtitle={false} withAction />
        <ScrollView horizontal scrollEnabled={false} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRow}>
          {Array.from({ length: 5 }, (_, index) => (
            <View key={index} style={{ width: 96 }}>
              <SkeletonBlock width={96} height={96} radius={22} />
              <View style={styles.categoryLabel}>
                <SkeletonBlock width={index % 2 ? 56 : 72} height={12} radius={6} />
              </View>
            </View>
          ))}
        </ScrollView>
      </View>

      {/* Популярне */}
      <View style={styles.section}>
        <SectionHeaderSkeleton />
        <ProductRowSkeleton />
      </View>

      {/* Бренди */}
      <View style={styles.section}>
        <SectionHeaderSkeleton />
        <BrandsRowSkeleton />
      </View>
    </SkeletonContainer>
  );
}

/** Рядок брендів: біла плитка 120×76 і назва під нею */
export function BrandsRowSkeleton() {
  return (
    <ScrollView horizontal scrollEnabled={false} showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
      {Array.from({ length: 4 }, (_, index) => (
        <View key={index} style={{ width: 120, alignItems: 'center', gap: 8 }}>
          <SkeletonBlock width={120} height={76} radius={20} />
          <SkeletonBlock width={index % 2 ? 60 : 80} height={12} radius={6} />
        </View>
      ))}
    </ScrollView>
  );
}

/* ------------------------------------------------------------------ */
/* Каталог: список категорій                                           */
/* ------------------------------------------------------------------ */

/** Скелетон списку категорій — та сама біла група з рядками, що й CategoryListItem */
export function CategoryListSkeleton({ count = 9 }: { count?: number }) {
  const { styles } = useThemedStyles(c => ({
    group: { marginHorizontal: spacing.screen, backgroundColor: c.card, borderRadius: 24, paddingVertical: 2 },
    row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingLeft: 10, paddingRight: 14, gap: 14 },
    textBlock: { flex: 1, gap: 7 },
    divider: { marginLeft: 82, height: 0.5, backgroundColor: c.line },
  }));

  return (
    <SkeletonContainer testID="skeleton-categories" label="Завантаження категорій">
      <View style={styles.group}>
        {Array.from({ length: count }, (_, index) => (
          <View key={index}>
            <View style={styles.row}>
              <SkeletonBlock width={58} height={58} radius={15} />
              <View style={styles.textBlock}>
                <SkeletonBlock width={`${[62, 48, 70, 55, 40][index % 5]}%`} height={16} radius={7} />
                <SkeletonBlock width={70} height={11} radius={5} />
              </View>
              <SkeletonBlock width={10} height={16} radius={4} />
            </View>
            {index < count - 1 ? <View style={styles.divider} /> : null}
          </View>
        ))}
      </View>
    </SkeletonContainer>
  );
}

/* ------------------------------------------------------------------ */
/* Категорія з товарами                                                */
/* ------------------------------------------------------------------ */

/** Чипи підкатегорій + сортування/фільтри + лічильник + сітка товарів */
export function CategoryProductsSkeleton({ withChips = true }: { withChips?: boolean }) {
  const { styles } = useThemedStyles(() => ({
    chips: { flexDirection: 'row', gap: 8, marginBottom: 14 },
    filterRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  }));

  return (
    <SkeletonContainer testID="skeleton-category" label="Завантаження товарів">
      {withChips ? (
        <View style={styles.chips}>
          {[64, 92, 78, 84].map((width, index) => (
            <SkeletonBlock key={index} width={width} height={36} radius={18} />
          ))}
        </View>
      ) : null}
      <View style={styles.filterRow}>
        <SkeletonBlock width={140} height={36} radius={18} />
        <SkeletonBlock width={96} height={36} radius={18} />
      </View>
      <SkeletonBlock width={84} height={13} radius={6} style={{ marginBottom: 12 }} />
      <ProductGridSkeleton count={6} />
    </SkeletonContainer>
  );
}

/* ------------------------------------------------------------------ */
/* Картка товару                                                       */
/* ------------------------------------------------------------------ */

const IMAGE_CARD_PADDING = 16;
const IMAGE_SIZE = Math.min(340, screenWidth - spacing.screen * 2 - IMAGE_CARD_PADDING * 2);

/**
 * Скелетон сторінки товару. Якщо ми прийшли з картки (є фото/назва/ціна) —
 * показуємо їх одразу, а скелетоном лише те, що ще вантажиться.
 */
export function ProductDetailSkeleton({ preview }: { preview?: HomeProduct }) {
  const insets = useSafeAreaInsets();
  const { styles } = useThemedStyles(c => ({
    content: { paddingHorizontal: spacing.screen, paddingTop: 16, paddingBottom: 28 },
    imageCard: {
      backgroundColor: '#FFFFFF',
      borderRadius: 28,
      padding: IMAGE_CARD_PADDING,
      marginBottom: 20,
      alignItems: 'center',
    },
    imageBox: { height: IMAGE_SIZE, width: '100%', alignItems: 'center', justifyContent: 'center' },
    dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 16 },
    title: { fontSize: 26, fontWeight: '700', letterSpacing: -0.5, color: c.text, lineHeight: 31, marginBottom: 12 },
    price: { fontSize: 30, fontWeight: '700', letterSpacing: -0.6, color: c.price, marginBottom: 20 },
    perks: { backgroundColor: c.card, borderRadius: 22, paddingHorizontal: 16, marginBottom: 20 },
    perkRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 13 },
    perkText: { flex: 1, gap: 6 },
    divider: { height: 0.5, backgroundColor: c.line, marginLeft: 46 },
    buyBar: {
      flexDirection: 'row',
      gap: 10,
      paddingHorizontal: spacing.screen,
      paddingTop: 10,
      backgroundColor: c.card,
      borderTopWidth: 0.5,
      borderTopColor: c.line,
    },
  }));
  const hasTitle = Boolean(preview?.title);
  const hasPrice = Boolean(preview?.price);

  return (
    <SkeletonContainer testID="skeleton-product" label="Завантаження товару" style={{ flex: 1 }}>
      <ScrollView scrollEnabled={false} showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.imageCard}>
          <View style={styles.imageBox}>
            {preview?.image ? (
              <ProductImage uri={preview.image} label={preview.title} size={IMAGE_SIZE} resizeMode="contain" backgroundColor="#FFFFFF" />
            ) : (
              <SkeletonBlock width={IMAGE_SIZE * 0.75} height={IMAGE_SIZE * 0.75} radius={28} />
            )}
          </View>
          <View style={styles.dots}>
            <SkeletonBlock width={18} height={6} radius={3} />
            <SkeletonBlock circle={6} />
            <SkeletonBlock circle={6} />
          </View>
        </View>

        <SkeletonBlock width={110} height={12} radius={6} style={{ marginBottom: 10 }} />

        {hasTitle ? (
          <Text style={styles.title}>{preview?.title}</Text>
        ) : (
          <SkeletonLines lines={2} lineHeight={24} gap={8} lastLineWidth="55%" style={{ marginBottom: 16 }} />
        )}

        {hasPrice ? (
          <Text style={styles.price}>{formatPrice(preview?.price ?? 0)}</Text>
        ) : (
          <SkeletonBlock width={140} height={32} radius={10} style={{ marginBottom: 20 }} />
        )}

        <View style={styles.perks}>
          {[0, 1, 2].map(index => (
            <View key={index}>
              <View style={styles.perkRow}>
                <SkeletonBlock circle={32} />
                <View style={styles.perkText}>
                  <SkeletonBlock width="55%" height={14} radius={6} />
                  <SkeletonBlock width="80%" height={11} radius={5} />
                </View>
              </View>
              {index < 2 ? <View style={styles.divider} /> : null}
            </View>
          ))}
        </View>

        <SkeletonBlock width={120} height={20} radius={8} style={{ marginBottom: 12 }} />
        <SkeletonLines lines={4} lineHeight={13} gap={9} lastLineWidth="45%" />
      </ScrollView>

      <View style={[styles.buyBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <SkeletonBlock circle={52} />
        <SkeletonBlock width="auto" height={52} radius={26} style={{ flex: 1 }} />
      </View>
    </SkeletonContainer>
  );
}

/* ------------------------------------------------------------------ */
/* Списки в профілі: замовлення, повідомлення, адреси, оплата          */
/* ------------------------------------------------------------------ */

type ListSkeletonProps = {
  count?: number;
  /** icon — кругла іконка зліва (повідомлення, адреси, оплата); none — без неї (замовлення) */
  leading?: 'icon' | 'none';
  /** card — кожен рядок окремою карткою; group — рядки в одній білій групі (налаштування) */
  variant?: 'card' | 'group';
  label?: string;
  testID?: string;
};

export function ListSkeleton({ count = 4, leading = 'icon', variant = 'card', label, testID = 'skeleton-list' }: ListSkeletonProps) {
  const { styles } = useThemedStyles(c => ({
    list: { gap: 12 },
    card: { backgroundColor: c.card, borderRadius: 22, padding: 16, flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
    group: { backgroundColor: c.card, borderRadius: 22, paddingHorizontal: 16, marginBottom: 20 },
    groupRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14 },
    text: { flex: 1, gap: 8 },
    divider: { height: 0.5, backgroundColor: c.line, marginLeft: 46 },
  }));

  if (variant === 'group') {
    return (
      <SkeletonContainer testID={testID} label={label}>
        {[Math.ceil(count / 2), Math.floor(count / 2)].filter(Boolean).map((rows, groupIndex) => (
          <View key={groupIndex}>
            <SkeletonBlock width={120} height={12} radius={6} style={{ marginBottom: 10, marginLeft: 4 }} />
            <View style={styles.group}>
              {Array.from({ length: rows }, (_, index) => (
                <View key={index}>
                  <View style={styles.groupRow}>
                    <SkeletonBlock width={32} height={32} radius={9} />
                    <View style={styles.text}>
                      <SkeletonBlock width={`${[55, 40, 65][index % 3]}%`} height={15} radius={7} />
                    </View>
                    <SkeletonBlock width={44} height={26} radius={13} />
                  </View>
                  {index < rows - 1 ? <View style={styles.divider} /> : null}
                </View>
              ))}
            </View>
          </View>
        ))}
      </SkeletonContainer>
    );
  }

  return (
    <SkeletonContainer testID={testID} label={label} style={styles.list}>
      {Array.from({ length: count }, (_, index) => (
        <View key={index} style={styles.card}>
          {leading === 'icon' ? <SkeletonBlock circle={40} /> : null}
          <View style={styles.text}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
              <SkeletonBlock width={`${[50, 62, 44, 58][index % 4]}%`} height={16} radius={7} />
              {leading === 'none' ? <SkeletonBlock width={72} height={22} radius={11} /> : null}
            </View>
            <SkeletonBlock width="85%" height={12} radius={6} />
            <SkeletonBlock width="40%" height={12} radius={6} />
          </View>
        </View>
      ))}
    </SkeletonContainer>
  );
}

/* ------------------------------------------------------------------ */
/* Сторінка з великим заголовком (обране, переглянуті, налаштування…) */
/* ------------------------------------------------------------------ */

type PageSkeletonProps = {
  /** grid — сітка товарів; list — картки-рядки; group — групи налаштувань */
  content: 'grid' | 'list' | 'group';
  label?: string;
  testID?: string;
};

/** Заголовок сторінки + вміст-заглушка. Кнопку «Назад» екран рендерить сам — справжню */
export function PageSkeleton({ content, label, testID = 'skeleton-page' }: PageSkeletonProps) {
  return (
    <ScrollView
      scrollEnabled={false}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: spacing.screen, paddingTop: 8, paddingBottom: 32 }}>
      <SkeletonContainer testID={testID} label={label}>
        <View style={{ gap: 10, marginBottom: 22 }}>
          <SkeletonBlock width={200} height={30} radius={10} />
          <SkeletonBlock width={150} height={14} radius={6} />
        </View>
        {content === 'grid' ? (
          <ProductGridSkeleton count={6} />
        ) : content === 'group' ? (
          <ListSkeleton variant="group" count={6} />
        ) : (
          <ListSkeleton count={3} />
        )}
      </SkeletonContainer>
    </ScrollView>
  );
}
