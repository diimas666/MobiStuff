import { memo, useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  FlatList,
  Image,
  Pressable,
  Text,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { spacing } from '../../constants/theme';
import { baseUrl } from '../../config/api';
import type { PromoBanner } from '../../types/promotion';
import { useThemedStyles } from '../../hooks/useThemedStyles';
import { useReduceMotion } from '../../hooks/useReduceMotion';
import { SectionHeader } from '../ui/SectionHeader';

const { width: screenWidth } = Dimensions.get('window');
const GAP = 10;
const bannerWidth = screenWidth - spacing.screen * 2;
const BANNER_HEIGHT = 176;
const AUTOPLAY_MS = 5000;

/** Яскраві акценти для «світіння» — щоб банер не був пласким сірим навіть з темним кольором з адмінки */
const ACCENTS = ['#34C759', '#FF9F0A', '#5E5CE6', '#FF375F', '#0A84FF', '#64D2FF'];

/** Позиції фото товарів «віялом»: [right, top, rotate, size] */
const STACK_LAYOUT: Array<{ right: number; top: number; rotate: string; size: number }> = [
  { right: 18, top: 34, rotate: '6deg', size: 104 },
  { right: 92, top: 18, rotate: '-10deg', size: 78 },
  { right: 70, top: 104, rotate: '12deg', size: 58 },
];

type Props = {
  items: PromoBanner[];
  visible?: boolean;
  onBannerPress?: (banner: PromoBanner) => void;
};

function resolveUri(uri?: string): string | undefined {
  if (!uri) return undefined;
  return uri.startsWith('/') ? `${baseUrl}${uri}` : uri;
}

/** Безкінечне «дихання» 0→1→0 на нативному драйвері (не навантажує JS-потік) */
function useLoop(duration: number, delay: number, enabled: boolean): Animated.Value {
  const value = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!enabled) {
      value.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(value, { toValue: 1, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(value, { toValue: 0, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [value, duration, delay, enabled]);

  return value;
}

/** Відблиск, що раз на кілька секунд пробігає по банеру */
function useSheen(enabled: boolean, delay: number): Animated.Value {
  const value = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!enabled) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(2600 + delay),
        Animated.timing(value, { toValue: 1, duration: 1400, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(value, { toValue: 0, duration: 0, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [value, enabled, delay]);

  return value;
}

type CardProps = {
  item: PromoBanner;
  index: number;
  animate: boolean;
  onPress?: (banner: PromoBanner) => void;
};

const PromoBannerCard = memo(function PromoBannerCard({ item, index, animate, onPress }: CardProps) {
  const { styles } = useThemedStyles(() => ({
    banner: { height: BANNER_HEIGHT, borderRadius: 24, overflow: 'hidden' },
    glow: { position: 'absolute', borderRadius: 999 },
    sheen: {
      position: 'absolute',
      top: -40,
      bottom: -40,
      width: 70,
      backgroundColor: 'rgba(255,255,255,0.16)',
    },
    photoOverlay: { ...absoluteFill, backgroundColor: 'rgba(0,0,0,0.38)' },
    content: { position: 'absolute', left: 20, top: 0, bottom: 0, justifyContent: 'center' },
    badge: {
      alignSelf: 'flex-start',
      marginBottom: 8,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
      backgroundColor: '#FF3B30',
    },
    badgeText: { fontSize: 13, fontWeight: '800', color: '#FFFFFF', letterSpacing: 0.2 },
    title: { fontSize: 24, lineHeight: 28, fontWeight: '800', letterSpacing: -0.5, color: '#FFFFFF' },
    subtitle: { marginTop: 4, fontSize: 15, lineHeight: 20, color: 'rgba(255,255,255,0.8)' },
    cta: {
      marginTop: 14,
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 2,
      paddingLeft: 14,
      paddingRight: 10,
      paddingVertical: 7,
      borderRadius: 999,
      backgroundColor: 'rgba(255,255,255,0.95)',
    },
    ctaText: { fontSize: 14, fontWeight: '700', color: '#1D1D1F' },
    productCard: {
      position: 'absolute',
      borderRadius: 18,
      backgroundColor: '#FFFFFF',
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#000',
      shadowOpacity: 0.25,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 6 },
      elevation: 6,
    },
    emoji: { position: 'absolute', right: 22, top: 34, fontSize: 92 },
  }));

  const accent = ACCENTS[index % ACCENTS.length];
  const base = item.color || '#1D1D1F';

  // Фото: спершу реальні товари акції, потім фото з адмінки (на весь банер), інакше — емодзі
  const [failed, setFailed] = useState<Record<string, true>>({});
  const productImages = (item.productImages ?? [])
    .map(resolveUri)
    .filter((uri): uri is string => Boolean(uri) && !failed[uri as string])
    .slice(0, STACK_LAYOUT.length);
  const coverImage = productImages.length === 0 ? resolveUri(item.imageUrl) : undefined;
  const showCover = Boolean(coverImage) && !failed[coverImage as string];

  const glow = useLoop(3800, index * 400, animate);
  const float1 = useLoop(2600, 0, animate);
  const float2 = useLoop(3100, 500, animate);
  const float3 = useLoop(2300, 900, animate);
  const floats = [float1, float2, float3];
  const sheen = useSheen(animate, index * 700);

  const contentWidth = showCover ? bannerWidth - 40 : bannerWidth * 0.56;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={item.title}
      onPress={() => onPress?.(item)}
      style={({ pressed }) => [
        styles.banner,
        { width: bannerWidth, backgroundColor: base },
        pressed && { opacity: 0.94, transform: [{ scale: 0.985 }] },
      ]}>
      {showCover && coverImage ? (
        <>
          <Image
            source={{ uri: coverImage }}
            style={absoluteFill}
            resizeMode="cover"
            onError={() => setFailed(prev => ({ ...prev, [coverImage]: true }))}
          />
          <View style={styles.photoOverlay} />
        </>
      ) : (
        <>
          {/* Кольорове «світіння»: кілька кіл з різною прозорістю імітують розмитий градієнт */}
          <Animated.View
            pointerEvents="none"
            style={{
              ...absoluteFill,
              transform: [
                { translateX: glow.interpolate({ inputRange: [0, 1], outputRange: [0, -14] }) },
                { scale: glow.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] }) },
              ],
            }}>
            <View style={[styles.glow, { width: 320, height: 320, right: -150, top: -90, backgroundColor: accent, opacity: 0.16 }]} />
            <View style={[styles.glow, { width: 230, height: 230, right: -100, top: -40, backgroundColor: accent, opacity: 0.2 }]} />
            <View style={[styles.glow, { width: 150, height: 150, right: -50, top: 10, backgroundColor: accent, opacity: 0.28 }]} />
          </Animated.View>
          <View
            pointerEvents="none"
            style={[styles.glow, { width: 220, height: 220, left: -90, bottom: -130, backgroundColor: 'rgba(0,0,0,0.22)' }]}
          />
          <View
            pointerEvents="none"
            style={[styles.glow, { width: 90, height: 90, left: bannerWidth * 0.45, top: -50, backgroundColor: 'rgba(255,255,255,0.07)' }]}
          />

          {productImages.length > 0
            ? productImages.map((uri, i) => {
                const slot = STACK_LAYOUT[i];
                return (
                  <Animated.View
                    key={uri}
                    pointerEvents="none"
                    style={[
                      styles.productCard,
                      {
                        width: slot.size,
                        height: slot.size,
                        right: slot.right,
                        top: slot.top,
                        zIndex: STACK_LAYOUT.length - i,
                        transform: [
                          { translateY: floats[i].interpolate({ inputRange: [0, 1], outputRange: [0, -7] }) },
                          { rotate: slot.rotate },
                        ],
                      },
                    ]}>
                    <Image
                      source={{ uri }}
                      style={{ width: slot.size - 14, height: slot.size - 14 }}
                      resizeMode="contain"
                      onError={() => setFailed(prev => ({ ...prev, [uri]: true }))}
                    />
                  </Animated.View>
                );
              })
            : item.emoji ? (
                <Animated.Text
                  pointerEvents="none"
                  style={[
                    styles.emoji,
                    {
                      transform: [
                        { translateY: float1.interpolate({ inputRange: [0, 1], outputRange: [0, -8] }) },
                        { rotate: float1.interpolate({ inputRange: [0, 1], outputRange: ['-6deg', '4deg'] }) },
                      ],
                    },
                  ]}>
                  {item.emoji}
                </Animated.Text>
              ) : null}
        </>
      )}

      {animate ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.sheen,
            {
              left: 0,
              transform: [
                { translateX: sheen.interpolate({ inputRange: [0, 1], outputRange: [-120, bannerWidth + 40] }) },
                { rotate: '18deg' },
              ],
            },
          ]}
        />
      ) : null}

      <View style={[styles.content, { width: contentWidth }]}>
        {item.maxDiscount ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>до −{item.maxDiscount}%</Text>
          </View>
        ) : null}
        <Text style={styles.title} numberOfLines={2}>
          {item.title}
        </Text>
        {item.subtitle ? (
          <Text style={styles.subtitle} numberOfLines={2}>
            {item.subtitle}
          </Text>
        ) : null}
        <View style={styles.cta}>
          <Text style={styles.ctaText}>{item.cta || 'До покупок'}</Text>
          <Ionicons name="chevron-forward" size={15} color="#1D1D1F" />
        </View>
      </View>
    </Pressable>
  );
});

const absoluteFill = { position: 'absolute' as const, left: 0, right: 0, top: 0, bottom: 0 };

/** Акції з сайту (адмінка → /api/promotions): живі банери з фото товарів і автопрокруткою */
export function PromoBannerCarousel({ items, visible = true, onBannerPress }: Props) {
  const { styles } = useThemedStyles(c => ({
    wrapper: { marginBottom: 32 },
    dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 12 },
    dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: c.line },
    dotActive: { width: 18, backgroundColor: c.text },
  }));
  const reduceMotion = useReduceMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const listRef = useRef<FlatList<PromoBanner>>(null);
  const dragging = useRef(false);

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const next = Math.round(event.nativeEvent.contentOffset.x / (bannerWidth + GAP));
    if (next !== activeIndex) setActiveIndex(next);
  };

  // Автопрокрутка; пауза, поки користувач гортає пальцем
  useEffect(() => {
    if (!visible || reduceMotion || items.length < 2) return;
    const timer = setTimeout(() => {
      if (dragging.current) return;
      const next = (activeIndex + 1) % items.length;
      listRef.current?.scrollToOffset({ offset: next * (bannerWidth + GAP), animated: true });
    }, AUTOPLAY_MS);
    return () => clearTimeout(timer);
  }, [activeIndex, items.length, visible, reduceMotion]);

  const renderItem = useCallback(
    ({ item, index }: { item: PromoBanner; index: number }) => (
      <PromoBannerCard item={item} index={index} animate={!reduceMotion} onPress={onBannerPress} />
    ),
    [reduceMotion, onBannerPress],
  );

  if (!visible || items.length === 0) return null;

  return (
    <View style={styles.wrapper}>
      <SectionHeader title="Акції" subtitle="Вигідніше, ніж зазвичай." />
      <FlatList
        ref={listRef}
        data={items}
        keyExtractor={item => item.id}
        horizontal
        snapToInterval={bannerWidth + GAP}
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        ItemSeparatorComponent={Separator}
        getItemLayout={(_, index) => ({ length: bannerWidth + GAP, offset: (bannerWidth + GAP) * index, index })}
        onScroll={onScroll}
        onScrollBeginDrag={() => {
          dragging.current = true;
        }}
        onMomentumScrollEnd={() => {
          dragging.current = false;
        }}
        onScrollEndDrag={() => {
          dragging.current = false;
        }}
        scrollEventThrottle={32}
        renderItem={renderItem}
      />
      {items.length > 1 ? (
        <View style={styles.dots}>
          {items.map((item, index) => (
            <View key={item.id} style={[styles.dot, index === activeIndex && styles.dotActive]} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

function Separator() {
  return <View style={{ width: GAP }} />;
}
