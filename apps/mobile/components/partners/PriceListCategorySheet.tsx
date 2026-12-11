import { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useCategories } from '../../hooks/useCategories';
import { useThemedStyles } from '../../hooks/useThemedStyles';

export type PriceListScope = { slug: string; title: string } | null;

type Props = {
  value: PriceListScope;
  onChange: (scope: PriceListScope) => void;
};

/**
 * Фільтр прайсу: кнопка з іконкою → знизу виїжджає список категорій.
 * Категорію можна розгорнути й обрати підкатегорію (напр. лише «Портативні колонки»).
 */
export function PriceListCategorySheet({ value, onChange }: Props) {
  const { categories } = useCategories();
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const { styles, colors } = useThemedStyles(c => ({
    trigger: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: c.card, borderRadius: 18, paddingHorizontal: 14, height: 52, marginBottom: 10 },
    triggerText: { flex: 1, fontSize: 16, fontWeight: '600', color: c.text },
    triggerHint: { fontSize: 13, color: c.ink3 },
    backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end' },
    sheet: { maxHeight: '80%', backgroundColor: c.screen, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingTop: 10, paddingBottom: 28 },
    grabber: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: c.line, marginBottom: 10 },
    head: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', paddingHorizontal: 20, marginBottom: 8 },
    title: { fontSize: 24, fontWeight: '700', letterSpacing: -0.4, color: c.text },
    sub: { marginTop: 2, fontSize: 14, color: c.ink3 },
    group: { marginHorizontal: 16, marginTop: 8, backgroundColor: c.card, borderRadius: 16, overflow: 'hidden' },
    row: { flexDirection: 'row', alignItems: 'center', minHeight: 50, paddingLeft: 14 },
    rowMain: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingVertical: 13, gap: 8 },
    rowText: { flex: 1, fontSize: 16, color: c.text },
    rowActive: { color: c.primary, fontWeight: '600' },
    count: { fontSize: 13, color: c.ink3 },
    chevron: { paddingHorizontal: 14, alignSelf: 'stretch', justifyContent: 'center' },
    subRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 30, paddingRight: 14, paddingVertical: 11 },
    subText: { flex: 1, fontSize: 15, color: c.text },
    sep: { height: 0.5, backgroundColor: c.line, marginLeft: 14 },
  }));

  const pick = (scope: PriceListScope) => {
    onChange(scope);
    setOpen(false);
  };

  const openSheet = () => {
    // розгортаємо категорію, у якій обрана підкатегорія
    setExpanded(categories.find(c => c.subcategories?.some(s => s.slug === value?.slug))?.id ?? null);
    setOpen(true);
  };

  const check = <Ionicons name="checkmark" size={20} color={colors.primary} />;

  return (
    <>
      <Pressable
        testID="price-list-filter"
        accessibilityRole="button"
        accessibilityLabel={`Категорія прайсу: ${value?.title ?? 'Увесь каталог'}`}
        onPress={openSheet}
        style={({ pressed }) => [styles.trigger, pressed && { opacity: 0.85 }]}>
        <Ionicons name="options-outline" size={22} color={colors.primary} />
        <Text style={styles.triggerText} numberOfLines={1}>
          {value?.title ?? 'Увесь каталог'}
        </Text>
        <Text style={styles.triggerHint}>{value ? 'Змінити' : 'Категорія'}</Text>
        <Ionicons name="chevron-down" size={18} color={colors.ink3} />
      </Pressable>

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <View style={styles.grabber} />
            <View style={styles.head}>
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>Що вивантажити?</Text>
                <Text style={styles.sub}>Увесь каталог або окрема категорія</Text>
              </View>
              <Pressable accessibilityRole="button" accessibilityLabel="Закрити" onPress={() => setOpen(false)} hitSlop={10}>
                <Ionicons name="close-circle" size={28} color={colors.ink3} />
              </Pressable>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.group}>
                <Pressable testID="price-scope-all" accessibilityRole="button" style={styles.row} onPress={() => pick(null)}>
                  <View style={styles.rowMain}>
                    <Text style={[styles.rowText, !value && styles.rowActive]}>Увесь каталог</Text>
                  </View>
                  <View style={styles.chevron}>{!value ? check : null}</View>
                </Pressable>
              </View>
              <View style={styles.group}>
                {categories.map((c, i) => {
                  const subs = (c.subcategories ?? []).filter(s => (s.count ?? 1) > 0);
                  const isOpen = expanded === c.id;
                  const active = value?.slug === c.id;
                  return (
                    <View key={c.id}>
                      {i > 0 ? <View style={styles.sep} /> : null}
                      <View style={styles.row}>
                        <Pressable
                          testID={`price-scope-${c.id}`}
                          accessibilityRole="button"
                          style={styles.rowMain}
                          onPress={() => pick({ slug: c.id, title: c.title })}>
                          <Text style={[styles.rowText, active && styles.rowActive]} numberOfLines={1}>
                            {c.title}
                          </Text>
                          {active ? check : c.count ? <Text style={styles.count}>{c.count}</Text> : null}
                        </Pressable>
                        {subs.length > 0 ? (
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={isOpen ? `Згорнути ${c.title}` : `Підкатегорії: ${c.title}`}
                            onPress={() => setExpanded(isOpen ? null : c.id)}
                            style={styles.chevron}
                            hitSlop={6}>
                            <Ionicons name={isOpen ? 'chevron-up' : 'chevron-down'} size={18} color={colors.ink3} />
                          </Pressable>
                        ) : (
                          <View style={styles.chevron} />
                        )}
                      </View>
                      {isOpen
                        ? subs.map(s => {
                            const subActive = value?.slug === s.slug;
                            return (
                              <Pressable
                                key={s.slug}
                                testID={`price-scope-${s.slug}`}
                                accessibilityRole="button"
                                style={styles.subRow}
                                onPress={() => pick({ slug: s.slug, title: s.title })}>
                                <Text style={[styles.subText, subActive && styles.rowActive]} numberOfLines={1}>
                                  {s.title}
                                </Text>
                                {subActive ? check : s.count ? <Text style={styles.count}>{s.count}</Text> : null}
                              </Pressable>
                            );
                          })
                        : null}
                    </View>
                  );
                })}
              </View>
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}
