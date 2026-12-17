import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useSettings } from '../../context/SettingsContext';

type Props = {
  selected: boolean;
  disabled?: boolean;
  size?: number;
};

/**
 * Акуратна радіо-позначка в стилі iOS: тонке кільце, коли не вибрано,
 * і зелене коло з галочкою (з легкою «пружинкою»), коли вибрано.
 */
export function RadioMark({ selected, disabled = false, size = 24 }: Props) {
  const { colors } = useSettings();
  const scale = useRef(new Animated.Value(selected ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(scale, {
      toValue: selected ? 1 : 0,
      useNativeDriver: true,
      speed: 22,
      bounciness: 9,
    }).start();
  }, [selected, scale]);

  return (
    <View
      style={[
        styles.ring,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderColor: selected ? colors.primary : colors.line,
        },
        disabled && styles.disabled,
      ]}>
      <Animated.View
        style={[
          styles.fill,
          {
            borderRadius: size / 2,
            backgroundColor: colors.primary,
            opacity: scale,
            transform: [{ scale }],
          },
        ]}>
        <Ionicons name="checkmark" size={size * 0.62} color={colors.onPrimary} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  ring: {
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  fill: {
    position: 'absolute', top: 0, right: 0, bottom: 0, left: 0,
    margin: -2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.4,
  },
});
