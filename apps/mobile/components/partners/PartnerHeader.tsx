import { Pressable, Text, View } from 'react-native';
import { BackButton } from '../navigation/BackButton';
import { useThemedStyles } from '../../hooks/useThemedStyles';

/** Шапка партнерського розділу: назад + перемикач «Опт / Дропшипінг» */
export function PartnerHeader({
  active,
  onBack,
  onSwitch,
}: {
  active: 'wholesale' | 'drop';
  onBack: () => void;
  onSwitch: (to: 'wholesale' | 'drop') => void;
}) {
  const { styles } = useThemedStyles(c => ({
    row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingBottom: 10 },
    seg: { flex: 1, flexDirection: 'row', backgroundColor: c.fill, borderRadius: 999, padding: 3 },
    item: { flex: 1, height: 34, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
    itemActive: { backgroundColor: c.card, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } },
    text: { fontSize: 14, fontWeight: '600', color: c.ink3 },
    textActive: { color: c.text },
  }));
  const tab = (id: 'wholesale' | 'drop', label: string) => (
    <Pressable
      testID={`partner-tab-${id}`}
      accessibilityRole="tab"
      accessibilityState={{ selected: active === id }}
      onPress={() => active !== id && onSwitch(id)}
      style={[styles.item, active === id && styles.itemActive]}>
      <Text style={[styles.text, active === id && styles.textActive]}>{label}</Text>
    </Pressable>
  );
  return (
    <View style={styles.row}>
      <BackButton onPress={onBack} />
      <View style={styles.seg} accessibilityRole="tablist">
        {tab('wholesale', 'Опт')}
        {tab('drop', 'Дропшипінг')}
      </View>
      <View style={{ width: 40 }} />
    </View>
  );
}
