import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { darkColors, lightColors } from '../../constants/themePalettes';
import { radius } from '../../constants/theme';
import { useSettings } from '../../context/SettingsContext';
import type { ThemeMode } from '../../types/settings';
import { THEME_MODE_OPTIONS } from '../../types/settings';
import { BottomSheet } from '../ui/BottomSheet';
import { RadioMark } from '../ui/RadioMark';
import { SettingPickerRow } from './SettingPickerRow';

type Props = {
  value: ThemeMode;
  onChange: (value: ThemeMode) => void;
};

const CLOSE_DELAY_MS = 220;

export function SettingThemeRow({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const currentLabel = THEME_MODE_OPTIONS.find(option => option.id === value)?.label ?? 'Світла';

  const select = (theme: ThemeMode) => {
    if (theme !== value) {
      onChange(theme);
    }
    // Даємо побачити анімацію галочки й зміну теми, потім закриваємо
    setTimeout(() => setOpen(false), CLOSE_DELAY_MS);
  };

  return (
    <>
      <SettingPickerRow
        testID="settings-theme-row"
        icon="contrast-outline"
        label="Тема оформлення"
        value={currentLabel}
        onPress={() => setOpen(true)}
      />

      <BottomSheet
        visible={open}
        onClose={() => setOpen(false)}
        title="Тема оформлення"
        subtitle="Змінюється одразу, без перезапуску застосунку">
        <View style={styles.cards}>
          {THEME_MODE_OPTIONS.map(option => (
            <ThemeCard
              key={option.id}
              theme={option.id}
              label={option.label}
              hint={option.hint}
              selected={option.id === value}
              onPress={() => select(option.id)}
            />
          ))}
        </View>
      </BottomSheet>
    </>
  );
}

type CardProps = {
  theme: ThemeMode;
  label: string;
  hint: string;
  selected: boolean;
  onPress: () => void;
};

function ThemeCard({ theme, label, hint, selected, onPress }: CardProps) {
  const { colors } = useSettings();
  const p = theme === 'dark' ? darkColors : lightColors;

  return (
    <Pressable
      testID={`theme-option-${theme}`}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={`${label} тема`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: selected ? colors.primary : 'transparent',
        },
        pressed && styles.pressed,
      ]}>
      {/* Мініатюра екрана в цій темі */}
      <View style={[styles.preview, { backgroundColor: p.screen, borderColor: p.lineSoft }]}>
        <View style={[styles.previewBar, { backgroundColor: p.text, width: '46%' }]} />
        <View style={[styles.previewCard, { backgroundColor: p.card }]}>
          <View style={[styles.previewThumb, { backgroundColor: p.fill }]} />
          <View style={styles.previewLines}>
            <View style={[styles.previewLine, { backgroundColor: p.text, width: '80%' }]} />
            <View style={[styles.previewLine, { backgroundColor: p.ink3, width: '55%' }]} />
          </View>
        </View>
        <View style={[styles.previewCard, { backgroundColor: p.card }]}>
          <View style={[styles.previewThumb, { backgroundColor: p.fill }]} />
          <View style={styles.previewLines}>
            <View style={[styles.previewLine, { backgroundColor: p.text, width: '70%' }]} />
            <View style={[styles.previewLine, { backgroundColor: p.ink3, width: '45%' }]} />
          </View>
        </View>
        <View style={[styles.previewButton, { backgroundColor: p.primary }]} />
      </View>

      <View style={styles.cardFooter}>
        <RadioMark selected={selected} size={22} />
        <View style={styles.cardText}>
          <Text style={[styles.cardLabel, { color: colors.text }]}>{label}</Text>
          <Text style={[styles.cardHint, { color: colors.textMuted }]} numberOfLines={2}>
            {hint}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cards: {
    flexDirection: 'row',
    gap: 12,
  },
  card: {
    flex: 1,
    borderRadius: radius.lg,
    borderWidth: 2,
    padding: 10,
    gap: 12,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  preview: {
    height: 150,
    borderRadius: 14,
    borderWidth: 1,
    padding: 10,
    gap: 8,
    overflow: 'hidden',
  },
  previewBar: {
    height: 8,
    borderRadius: 4,
    marginBottom: 2,
  },
  previewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 7,
    borderRadius: 9,
  },
  previewThumb: {
    width: 22,
    height: 22,
    borderRadius: 6,
  },
  previewLines: {
    flex: 1,
    gap: 5,
  },
  previewLine: {
    height: 5,
    borderRadius: 3,
  },
  previewButton: {
    marginTop: 'auto',
    height: 16,
    borderRadius: 8,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingHorizontal: 2,
    paddingBottom: 2,
  },
  cardText: {
    flex: 1,
    gap: 2,
  },
  cardLabel: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 22,
  },
  cardHint: {
    fontSize: 12,
    lineHeight: 16,
  },
});
