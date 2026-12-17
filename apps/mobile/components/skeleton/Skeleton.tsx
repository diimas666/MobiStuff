import { useEffect, type ReactNode } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  View,
  type DimensionValue,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSettings } from '../../context/SettingsContext';

/**
 * Одна спільна анімація «дихання» на всі блоки скелетона.
 * Так усі плашки пульсують синхронно (виглядає охайно), а на екрані
 * крутиться лише один Animated.loop на нативному драйвері — без навантаження на JS.
 */
const pulse = new Animated.Value(0);
let subscribers = 0;
let loop: Animated.CompositeAnimation | null = null;
let reduceMotion = false;

AccessibilityInfo.isReduceMotionEnabled()
  .then(value => {
    reduceMotion = value;
  })
  .catch(() => {});

function startPulse() {
  if (loop || reduceMotion) return;
  pulse.setValue(0);
  loop = Animated.loop(
    Animated.sequence([
      Animated.timing(pulse, {
        toValue: 1,
        duration: 750,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(pulse, {
        toValue: 0,
        duration: 750,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      }),
    ]),
  );
  loop.start();
}

function stopPulse() {
  loop?.stop();
  loop = null;
}

function useSharedPulse() {
  useEffect(() => {
    subscribers += 1;
    if (subscribers === 1) startPulse();
    return () => {
      subscribers -= 1;
      if (subscribers === 0) stopPulse();
    };
  }, []);
}

const animatedOpacity = pulse.interpolate({
  inputRange: [0, 1],
  outputRange: [1, 0.45],
});

type BlockProps = {
  width?: DimensionValue;
  height?: DimensionValue;
  radius?: number;
  circle?: number;
  style?: StyleProp<ViewStyle>;
};

/** Сіра плашка-заглушка. circle={44} — коло діаметром 44 */
export function SkeletonBlock({ width = '100%', height = 14, radius = 8, circle, style }: BlockProps) {
  const { colors } = useSettings();
  useSharedPulse();

  const size = circle ? { width: circle, height: circle, borderRadius: circle / 2 } : { width, height, borderRadius: radius };

  return (
    <Animated.View
      style={[
        { backgroundColor: colors.fill, opacity: animatedOpacity },
        size,
        style,
      ]}
    />
  );
}

type LinesProps = {
  lines?: number;
  lineHeight?: number;
  gap?: number;
  lastLineWidth?: DimensionValue;
  style?: StyleProp<ViewStyle>;
};

/** Кілька рядків «тексту»: останній коротший, як у справжньому абзаці */
export function SkeletonLines({ lines = 2, lineHeight = 14, gap = 8, lastLineWidth = '60%', style }: LinesProps) {
  return (
    <View style={[{ gap }, style]}>
      {Array.from({ length: lines }, (_, index) => (
        <SkeletonBlock
          key={index}
          height={lineHeight}
          width={index === lines - 1 && lines > 1 ? lastLineWidth : '100%'}
          radius={lineHeight / 2}
        />
      ))}
    </View>
  );
}

type ContainerProps = {
  children: ReactNode;
  label?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

/**
 * Обгортка екрана-скелетона: для VoiceOver/TalkBack це один елемент
 * «Завантаження…», щоб читач екрана не проговорював порожні плашки.
 */
export function SkeletonContainer({ children, label = 'Завантаження', testID, style }: ContainerProps) {
  return (
    <View
      testID={testID}
      style={style}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityState={{ busy: true }}
      pointerEvents="none">
      {children}
    </View>
  );
}
