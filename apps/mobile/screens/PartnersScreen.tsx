import { useEffect, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Screen } from '../components/Screen';
import { PartnerHeader } from '../components/partners/PartnerHeader';
import {
  Chips,
  Eyebrow,
  Faq,
  FeatureList,
  GlowCard,
  PARTNER_GLOW,
  PartnerLeadForm,
  PrimaryButton,
  SectionTitle,
  Steps,
} from '../components/partners/PartnerUi';
import { nextTier, tierForUsd } from '../config/partnerTerms';
import { useCart } from '../context/CartContext';
import { usePartnerTerms } from '../hooks/usePartnerTerms';
import { useThemedStyles } from '../hooks/useThemedStyles';
import type { RootStackParamList } from '../navigation/types';
import { track } from '../services/telemetry';
import { formatPrice } from '../types/catalog';
import { getCartTotals } from '../utils/cartTotals';

type Props = NativeStackScreenProps<RootStackParamList, 'Partners'>;

const fmtUsd = (n: number) => `$${Math.round(n).toLocaleString('uk-UA')}`;
const CALC_STEPS = [300, 500, 1000, 2000, 3000, 5000];

/** «Оптовим партнерам»: рівні знижок, калькулятор, оформлення кошика за оптовою ціною, заявка */
export function PartnersScreen({ navigation }: Props) {
  const terms = usePartnerTerms();
  const { items } = useCart();
  const cartUah = useMemo(() => getCartTotals(items).total, [items]);
  const cartUsd = cartUah / terms.usdRate;
  const cartTier = tierForUsd(terms.tiers, cartUsd);
  const cartNext = nextTier(terms.tiers, cartUsd);
  const minUsd = Math.min(...terms.tiers.map(t => t.fromUsd));
  const maxDiscount = Math.max(...terms.tiers.map(t => t.discount));
  const [calcUsd, setCalcUsd] = useState(1000);

  useEffect(() => {
    track('partner_view');
  }, []);

  const calc = useMemo(() => {
    const t = tierForUsd(terms.tiers, calcUsd);
    const uah = calcUsd * terms.usdRate;
    return { tier: t, uah, saved: t ? Math.round((uah * t.discount) / 100) : 0, next: nextTier(terms.tiers, calcUsd) };
  }, [calcUsd, terms]);

  const { styles, colors } = useThemedStyles(c => ({
    content: { paddingHorizontal: 16, paddingBottom: 48, gap: 34 },
    heroTitle: { marginTop: 18, fontSize: 34, lineHeight: 38, fontWeight: '800', letterSpacing: -1, color: '#FFFFFF' },
    heroText: { marginTop: 12, fontSize: 16, lineHeight: 23, color: 'rgba(255,255,255,0.7)' },
    stats: { flexDirection: 'row', marginTop: 22, gap: 8 },
    stat: { flex: 1, backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 16, paddingVertical: 12, paddingHorizontal: 10 },
    statValue: { fontSize: 20, fontWeight: '800', color: '#FFFFFF', letterSpacing: -0.4 },
    statLabel: { marginTop: 2, fontSize: 12, lineHeight: 15, color: 'rgba(255,255,255,0.6)' },
    tier: { backgroundColor: c.card, borderRadius: 24, padding: 18, borderWidth: 1.5, borderColor: 'transparent' },
    tierHot: { borderColor: c.primary },
    tierTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    tierName: { fontSize: 15, fontWeight: '700', color: c.ink3, textTransform: 'uppercase', letterSpacing: 0.5 },
    tierBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: c.accentSoft },
    tierBadgeText: { fontSize: 12, fontWeight: '700', color: c.primary },
    tierDiscount: { marginTop: 6, fontSize: 44, fontWeight: '800', letterSpacing: -1.5, color: c.text },
    tierFrom: { fontSize: 15, color: c.ink3 },
    perk: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
    perkText: { fontSize: 15, color: c.text, flex: 1 },
    calcLabel: { fontSize: 14, color: 'rgba(255,255,255,0.6)' },
    calcBig: { fontSize: 34, fontWeight: '800', color: '#FFFFFF', letterSpacing: -1 },
    calcRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 18, gap: 10 },
    calcBox: { flex: 1, backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 18, padding: 14 },
    calcBoxValue: { marginTop: 4, fontSize: 22, fontWeight: '800', color: '#FFFFFF' },
    calcHint: { marginTop: 14, fontSize: 14, lineHeight: 20, color: 'rgba(255,255,255,0.7)' },
    orderCard: { backgroundColor: c.card, borderRadius: 26, padding: 18, gap: 14 },
    orderTitle: { fontSize: 20, fontWeight: '700', color: c.text, letterSpacing: -0.3 },
    orderText: { fontSize: 15, lineHeight: 21, color: c.ink3 },
    bar: { height: 10, borderRadius: 5, backgroundColor: c.fill, overflow: 'hidden' },
    barFill: { height: 10, borderRadius: 5, backgroundColor: c.primary },
    manager: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: c.accentSoft, borderRadius: 22, padding: 16, marginTop: 6 },
    managerIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' },
    managerText: { flex: 1, fontSize: 15, lineHeight: 21, fontWeight: '600', color: c.text },
  }));

  const progress = cartNext ? Math.min(1, cartUsd / cartNext.fromUsd) : 1;

  return (
    <Screen variant="home" testID="screen-partners">
      <PartnerHeader active="wholesale" onBack={() => navigation.goBack()} onSwitch={() => navigation.replace('Dropshipping')} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {/* Hero */}
          <GlowCard>
            <Eyebrow icon="briefcase" label="Оптовим партнерам" />
            <Text style={styles.heroTitle} accessibilityRole="header">
              Купуйте оптом —{'\n'}
              <Text style={{ color: PARTNER_GLOW }}>до −{maxDiscount}%</Text> від ціни сайту
            </Text>
            <Text style={styles.heroText}>
              Для магазинів, точок продажу та маркетплейсів. Знижка на кожен товар, особистий менеджер і відправка за 1 робочий день.
            </Text>
            <View style={styles.stats}>
              <View style={styles.stat}>
                <Text style={styles.statValue}>{fmtUsd(minUsd)}</Text>
                <Text style={styles.statLabel}>мінімальне замовлення</Text>
              </View>
              <View style={styles.stat}>
                <Text style={styles.statValue}>5000+</Text>
                <Text style={styles.statLabel}>товарів в асортименті</Text>
              </View>
              <View style={styles.stat}>
                <Text style={styles.statValue}>1 день</Text>
                <Text style={styles.statLabel}>на відправку</Text>
              </View>
            </View>
          </GlowCard>

          {/* Рівні */}
          <View>
            <SectionTitle eyebrow="Рівні партнерства" title="Чим більше замовлення — тим більша знижка" text={`Рахуємо від ціни на сайті за курсом ${terms.usdRate.toFixed(2)} ₴/$.`} />
            <View style={{ gap: 12 }}>
              {terms.tiers.map((t, i) => (
                <View key={t.id} style={[styles.tier, i === 1 && styles.tierHot]} testID={`tier-${t.id}`}>
                  <View style={styles.tierTop}>
                    <Text style={styles.tierName}>{t.name}</Text>
                    {i === 1 ? (
                      <View style={styles.tierBadge}>
                        <Text style={styles.tierBadgeText}>Найпопулярніший</Text>
                      </View>
                    ) : null}
                  </View>
                  <Text style={styles.tierDiscount}>−{t.discount}%</Text>
                  <Text style={styles.tierFrom}>
                    від {fmtUsd(t.fromUsd)} · ≈ {formatPrice(Math.ceil(t.fromUsd * terms.usdRate))}
                  </Text>
                  {t.perks.map(p => (
                    <View key={p} style={styles.perk}>
                      <Ionicons name="checkmark-circle" size={18} color={colors.primary} />
                      <Text style={styles.perkText}>{p}</Text>
                    </View>
                  ))}
                </View>
              ))}
            </View>
          </View>

          {/* Калькулятор */}
          <GlowCard>
            <Text style={{ fontSize: 13, fontWeight: '700', color: PARTNER_GLOW, textTransform: 'uppercase', letterSpacing: 0.6 }}>Калькулятор вигоди</Text>
            <Text style={[styles.heroTitle, { fontSize: 26, lineHeight: 30, marginTop: 6 }]}>Скільки ви заощадите</Text>
            <Text style={[styles.calcLabel, { marginTop: 16, marginBottom: 10 }]}>Сума замовлення за цінами сайту</Text>
            <Chips dark testIDPrefix="calc" options={CALC_STEPS} value={calcUsd} onChange={setCalcUsd} format={fmtUsd} />
            <View style={styles.calcRow}>
              <View style={styles.calcBox}>
                <Text style={styles.calcLabel}>Ваш рівень</Text>
                <Text style={styles.calcBoxValue}>{calc.tier ? `${calc.tier.name} −${calc.tier.discount}%` : '—'}</Text>
              </View>
              <View style={styles.calcBox}>
                <Text style={styles.calcLabel}>Економія</Text>
                <Text style={[styles.calcBoxValue, { color: PARTNER_GLOW }]} testID="calc-saved">{formatPrice(calc.saved)}</Text>
              </View>
            </View>
            <Text style={styles.calcHint}>
              Замовлення ≈ {formatPrice(Math.round(calc.uah))}
              {calc.tier ? ` → до оплати ${formatPrice(Math.round(calc.uah - calc.saved))}` : ''}.
              {calc.next ? ` Ще ${fmtUsd(calc.next.fromUsd - calcUsd)} — і знижка −${calc.next.discount}%.` : ' Це максимальна знижка.'}
            </Text>
          </GlowCard>

          {/* Оформлення кошика оптом */}
          <View style={styles.orderCard} testID="wholesale-order-card">
            <Text style={styles.orderTitle}>Замовити оптом у застосунку</Text>
            {items.length === 0 ? (
              <>
                <Text style={styles.orderText}>
                  Додайте товари в кошик — як тільки сума досягне {fmtUsd(minUsd)}, оформите її за оптовою ціною і оплатите карткою або на рахунок ФОП.
                </Text>
                <PrimaryButton label="Перейти до каталогу" icon="grid" variant="outline" onPress={() => navigation.navigate('MainTabs', { screen: 'Categories' })} />
              </>
            ) : (
              <>
                <Text style={styles.orderText}>
                  У кошику {formatPrice(cartUah)} ≈ {fmtUsd(cartUsd)}.{' '}
                  {cartTier
                    ? `Рівень «${cartTier.name}»: знижка −${cartTier.discount}% = −${formatPrice(Math.round((cartUah * cartTier.discount) / 100))}.`
                    : `До оптової ціни ще ${fmtUsd(minUsd - cartUsd)}.`}
                </Text>
                {cartNext ? (
                  <View>
                    <View style={styles.bar}>
                      <View style={[styles.barFill, { width: `${Math.max(4, progress * 100)}%` }]} />
                    </View>
                    <Text style={[styles.orderText, { fontSize: 13, marginTop: 6 }]}>
                      Ще {fmtUsd(cartNext.fromUsd - cartUsd)} до рівня «{cartNext.name}» (−{cartNext.discount}%)
                    </Text>
                  </View>
                ) : null}
                {cartTier ? (
                  <PrimaryButton testID="wholesale-checkout" label={`Оформити з знижкою −${cartTier.discount}%`} onPress={() => navigation.navigate('Checkout', { partner: 'wholesale' })} />
                ) : (
                  <PrimaryButton label="Додати ще товарів" icon="add" variant="outline" onPress={() => navigation.navigate('MainTabs', { screen: 'Categories' })} />
                )}
              </>
            )}
          </View>

          {/* Переваги */}
          <View>
            <SectionTitle eyebrow="Чому MobiStuff" title="Партнерство без зайвих умов" />
            <FeatureList
              items={[
                { icon: 'pricetags', title: 'Знижка на весь асортимент', text: 'Навушники, павербанки, зарядки, чохли, скло — понад 5000 товарів від перевірених брендів.' },
                { icon: 'layers', title: 'Асорті без мінімалок', text: 'Немає мінімальної кількості одного артикулу: збирайте замовлення з різних категорій.' },
                { icon: 'document-text', title: 'Документи та ФОП', text: 'Оплата карткою або на рахунок ФОП. Рахунок і видаткову накладну надаємо із замовленням.' },
                { icon: 'rocket', title: 'Відправка за 1 день', text: 'Збираємо й відправляємо Новою Поштою протягом 1 робочого дня після оплати.' },
              ]}
            />
          </View>

          {/* Як почати */}
          <View>
            <SectionTitle eyebrow="Як почати" title="Три кроки до оптових цін" />
            <Steps
              items={[
                { title: 'Залиште заявку', text: 'Коротка форма нижче — до 2 хвилин. Реєстрація ФОП для старту не потрібна.' },
                { title: 'Погодимо умови', text: 'Менеджер звʼяжеться протягом 30 хвилин у робочий час, підбере асортимент і зафіксує ваш рівень.' },
                { title: 'Збираємо й відправляємо', text: 'Після оплати карткою чи на ФОП відправляємо протягом 1 робочого дня.' },
              ]}
            />
            <View style={styles.manager}>
              <View style={styles.managerIcon}>
                <Ionicons name="headset" size={22} color="#FFFFFF" />
              </View>
              <Text style={styles.managerText}>Особистий менеджер супроводжує вас на всіх етапах співпраці.</Text>
            </View>
          </View>

          {/* FAQ */}
          <View>
            <SectionTitle eyebrow="Питання" title="Відповіді на популярні питання" />
            <Faq
              items={[
                { q: 'Яка мінімальна сума оптового замовлення?', a: `Оптові ціни діють від ${fmtUsd(minUsd)} за цінами сайту в перерахунку на гривню за поточним курсом. Мінімальної кількості одного артикулу немає.` },
                { q: 'Як рахується знижка?', a: 'Знижка застосовується до кожного товару від ціни на сайті. Рівень визначається сумою замовлення: чим більше — тим більша знижка на всі позиції одразу.' },
                { q: 'Як оплатити?', a: 'Карткою за реквізитами або на рахунок ФОП — менеджер надішле рахунок одразу після оформлення. Постійним партнерам VIP можемо погодити відстрочку.' },
                { q: 'Чи можна повернути товар?', a: 'Так. Товар із заводським браком обмінюємо або повертаємо кошти, діє гарантія виробника.' },
              ]}
            />
          </View>

          <PartnerLeadForm
            type="wholesale"
            volumes={['$300–1000 на місяць', '$1000–3000 на місяць', 'Понад $3000 на місяць']}
            channelPlaceholder="Магазин, маркетплейс, Instagram…"
            submitLabel="Стати партнером"
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
