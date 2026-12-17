import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { radius } from '../../constants/theme';
import { useSettings } from '../../context/SettingsContext';
import type { AppLanguage } from '../../types/settings';
import { LANGUAGE_OPTIONS } from '../../types/settings';
import { BottomSheet } from '../ui/BottomSheet';
import { RadioMark } from '../ui/RadioMark';
import { SettingPickerRow } from './SettingPickerRow';

type Props = {
  value: AppLanguage;
  onChange: (value: AppLanguage) => void;
};

const CLOSE_DELAY_MS = 220;

export function SettingLanguageRow({ value, onChange }: Props) {
  const { colors } = useSettings();
  const [open, setOpen] = useState(false);
  const current = LANGUAGE_OPTIONS.find(option => option.id === value) ?? LANGUAGE_OPTIONS[0];

  const select = (language: AppLanguage) => {
    if (language !== value) {
      onChange(language);
    }
    setTimeout(() => setOpen(false), CLOSE_DELAY_MS);
  };

  return (
    <>
      <SettingPickerRow
        testID="settings-language-row"
        icon="language-outline"
        label="Мова інтерфейсу"
        value={current.label}
        onPress={() => setOpen(true)}
      />

      <BottomSheet
        visible={open}
        onClose={() => setOpen(false)}
        title="Мова інтерфейсу"
        subtitle="Інші мови додамо в наступних оновленнях">
        <View style={[styles.group, { backgroundColor: colors.card }]}>
          {LANGUAGE_OPTIONS.map((option, index) => {
            const selected = option.id === value;
            const disabled = !option.available;

            return (
              <View key={option.id}>
                {index > 0 ? (
                  <View style={[styles.separator, { backgroundColor: colors.lineSoft }]} />
                ) : null}
                <Pressable
                  testID={`language-option-${option.id}`}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected, disabled }}
                  accessibilityLabel={disabled ? `${option.label}, незабаром` : option.label}
                  disabled={disabled}
                  onPress={() => select(option.id)}
                  style={({ pressed }) => [
                    styles.option,
                    pressed && { backgroundColor: colors.fill },
                  ]}>
                  <View style={[styles.flagWrap, { backgroundColor: colors.fill }, disabled && styles.dim]}>
                    <Text style={styles.flag}>{option.flag}</Text>
                  </View>
                  <View style={[styles.optionText, disabled && styles.dim]}>
                    <Text style={[styles.optionLabel, { color: colors.text }]}>{option.label}</Text>
                    <Text style={[styles.optionHint, { color: colors.textMuted }]}>{option.hint}</Text>
                  </View>
                  {disabled ? (
                    <View style={[styles.soon, { backgroundColor: colors.fill }]}>
                      <Text style={[styles.soonText, { color: colors.textMuted }]}>Скоро</Text>
                    </View>
                  ) : (
                    <RadioMark selected={selected} />
                  )}
                </Pressable>
              </View>
            );
          })}
        </View>
      </BottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  group: {
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 70,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 64,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  flagWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flag: {
    fontSize: 22,
  },
  optionText: {
    flex: 1,
    gap: 2,
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  optionHint: {
    fontSize: 13,
  },
  soon: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  soonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  dim: {
    opacity: 0.5,
  },
});
