import { useEffect, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, Share, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Screen } from '../components/Screen';
import { PartnerHeader } from '../components/partners/PartnerHeader';
import { PriceListCategorySheet, type PriceListScope } from '../components/partners/PriceListCategorySheet';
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
import { baseUrl } from '../config/api';
import { PARTNER_LINKS, dropPriceOf } from '../config/partnerTerms';
import { useCart } from '../context/CartContext';
import { showToast } from '../context/ToastContext';
import { usePartnerTerms } from '../hooks/usePartnerTerms';
import { useThemedStyles } from '../hooks/useThemedStyles';
import type { RootStackParamList } from '../navigation/types';
import { track } from '../services/telemetry';
import { formatPrice } from '../types/catalog';

type Props = NativeStackScreenProps<RootStackParamList, 'Dropshipping'>;

const EXAMPLE_PRICE = 499;
const EXAMPLE_SELL = 749;

/** «Дропшипінг»: продаж без складу і ФОП, калькулятор доходу, прайс, передача замовлення, заявка */
export function DropshippingScreen({ navigation }: Props) {
  const terms = usePartnerTerms();
  const pct = terms.dropPercent;
  const { items, totalQuantity } = useCart();
  const [perDay, setPerDay] = useState(5);
  const [priceScope, setPriceScope] = useState<PriceListScope>(null);
  const [avgPrice, setAvgPrice] = useState(500);
  const [markup, setMarkup] = useState(25);

  useEffect(() => {
    track('partner_view');
  }, []);

  const exampleDrop = dropPriceOf(EXAMPLE_PRICE, pct);
  const income = useMemo(() => {
    const drop = dropPriceOf(avgPrice, pct);
    const sell = Math.ceil(drop * (1 + markup / 100));
    const perSale = sell - drop;
    return { drop, sell, perSale, month: perSale * perDay * 30 };
  }, [avgPrice, markup, perDay, pct]);

  const { styles, colors } = useThemedStyles(c => ({
    content: { paddingHorizontal: 16, paddingBottom: 48, gap: 34 },
    heroTitle: { marginTop: 18, fontSize: 34, lineHeight: 38, fontWeight: '800', letterSpacing: -1, color: '#FFFFFF' },
    heroText: { marginTop: 12, fontSize: 16, lineHeight: 23, color: 'rgba(255,255,255,0.7)' },
    receipt: { marginTop: 22, backgroundColor: '#FFFFFF', borderRadius: 22, padding: 16 },
    rRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 9 },
    rLabel: { fontSize: 15, color: '#6E6E73' },
    rValue: { fontSize: 15, color: '#1D1D1F', fontWeight: '500' },
    rTotal: { borderTopWidth: 0.5, borderTopColor: '#D2D2D7', paddingTop: 9 },
    earn: { marginTop: 14, backgroundColor: '#1D1D1F', borderRadius: 16, paddingHorizontal: 14, paddingVertical: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    calcLabel: { fontSize: 14, color: 'rgba(255,255,255,0.6)', marginTop: 16, marginBottom: 10 },
    calcBox: { flex: 1, backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 18, padding: 14 },
    calcBoxValue: { marginTop: 4, fontSize: 20, fontWeight: '800', color: '#FFFFFF' },
    exportRow: { flexDirection: 'row', gap: 10 },
    exportBtn: { flex: 1, backgroundColor: c.card, borderRadius: 20, paddingVertical: 16, alignItems: 'center', gap: 6 },
    exportTitle: { fontSize: 15, fontWeight: '700', color: c.text },
    exportSub: { fontSize: 12, color: c.ink3, textAlign: 'center', paddingHorizontal: 4 },
    feedLink: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 12 },
    feedLinkText: { fontSize: 14, fontWeight: '600', color: c.primary },
    orderCard: { backgroundColor: c.card, borderRadius: 26, padding: 18, gap: 14 },
    orderTitle: { fontSize: 20, fontWeight: '700', color: c.text, letterSpacing: -0.3 },
    orderText: { fontSize: 15, lineHeight: 21, color: c.ink3 },
  }));

  // прайс: категорія + тільки товари в наявності
  const exportUrl = (path: string) => {
    const qs = `inStock=1${priceScope ? `&category=${encodeURIComponent(priceScope.slug)}` : ''}`;
    return `${baseUrl}${path}&${qs}`;
  };
  const openExport = (path: string) => {
    void Linking.openURL(exportUrl(path)).catch(() => showToast('Не вдалося відкрити прайс', 'error'));
  };
  const shareFeed = () => {
    void Share.share({ message: exportUrl(PARTNER_LINKS.priceListXml) }).catch(() => {});
  };

  return (
    <Screen variant="home" testID="screen-dropshipping">
      <PartnerHeader active="drop" onBack={() => navigation.goBack()} onSwitch={() => navigation.replace('Partners')} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {/* Hero + приклад ціни */}
          <GlowCard>
            <Eyebrow icon="cube" label="Дропшипінг з MobiStuff" />
            <Text style={styles.heroTitle} accessibilityRole="header">
              Продавайте без складу <Text style={{ color: PARTNER_GLOW }}>і без ФОП</Text>
            </Text>
            <Text style={styles.heroText}>
              Ви знаходите покупця — ми пакуємо й відправляємо від нашого ФОП. Без стартового капіталу, реєстрації та закупівлі наперед.
            </Text>
            <View style={styles.receipt}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ fontSize: 14, fontWeight: '700', color: '#1D1D1F' }}>Приклад замовлення</Text>
                <View style={{ backgroundColor: '#E7F4EC', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 }}>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: '#138A47' }}>ТТН від ФОП</Text>
                </View>
              </View>
              <View style={styles.rRow}>
                <Text style={styles.rLabel}>Ціна на сайті</Text>
                <Text style={styles.rValue}>{formatPrice(EXAMPLE_PRICE)}</Text>
              </View>
              <View style={styles.rRow}>
                <Text style={styles.rLabel}>Сервіс ФОП +{pct}%</Text>
                <Text style={styles.rValue}>+{formatPrice(exampleDrop - EXAMPLE_PRICE)}</Text>
              </View>
              <View style={[styles.rRow, styles.rTotal]}>
                <Text style={[styles.rValue, { fontWeight: '700' }]}>Ваша дроп-ціна</Text>
                <Text style={[styles.rValue, { fontWeight: '700' }]}>{formatPrice(exampleDrop)}</Text>
              </View>
              <View style={styles.rRow}>
                <Text style={styles.rLabel}>Ви продаєте за</Text>
                <Text style={styles.rValue}>{formatPrice(EXAMPLE_SELL)}</Text>
              </View>
              <View style={styles.earn}>
                <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14 }}>Ваш заробіток</Text>
                <Text style={{ color: PARTNER_GLOW, fontSize: 26, fontWeight: '800' }}>+{formatPrice(EXAMPLE_SELL - exampleDrop)}</Text>
              </View>
            </View>
          </GlowCard>

          {/* Передати замовлення */}
          <View style={styles.orderCard} testID="drop-order-card">
            <Text style={styles.orderTitle}>Передати замовлення клієнта</Text>
            {items.length === 0 ? (
              <>
                <Text style={styles.orderText}>
                  Додайте в кошик товари, які замовив ваш клієнт. Далі вкажете дані отримувача, свою ціну продажу й картку для виплати — і оплатите дроп-ціну карткою або на ФОП.
                </Text>
                <PrimaryButton label="Обрати товари" icon="grid" variant="outline" onPress={() => navigation.navigate('MainTabs', { screen: 'Categories' })} />
              </>
            ) : (
              <>
                <Text style={styles.orderText}>
                  У кошику {totalQuantity} шт. Оформимо за дроп-ціною (ціна сайту +{pct}%), посилку відправимо від нашого ФОП напряму вашому клієнту.
                </Text>
                <PrimaryButton testID="drop-checkout" label="Оформити дроп-замовлення" onPress={() => navigation.navigate('Checkout', { partner: 'drop' })} />
              </>
            )}
          </View>

          {/* Калькулятор доходу */}
          <GlowCard>
            <Text style={{ fontSize: 13, fontWeight: '700', color: PARTNER_GLOW, textTransform: 'uppercase', letterSpacing: 0.6 }}>Калькулятор</Text>
            <Text style={[styles.heroTitle, { fontSize: 26, lineHeight: 30, marginTop: 6 }]}>Розрахуйте свій дохід</Text>
            <Text style={styles.calcLabel}>Продажів на день</Text>
            <Chips dark testIDPrefix="perday" options={[1, 3, 5, 10, 20]} value={perDay} onChange={setPerDay} format={v => String(v)} />
            <Text style={styles.calcLabel}>Середня ціна товару на сайті</Text>
            <Chips dark options={[250, 500, 1000, 2000]} value={avgPrice} onChange={setAvgPrice} format={v => formatPrice(v)} />
            <Text style={styles.calcLabel}>Ваша наценка</Text>
            <Chips dark testIDPrefix="markup" options={[15, 25, 40, 60]} value={markup} onChange={setMarkup} format={v => `+${v}%`} />
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 18 }}>
              <View style={styles.calcBox}>
                <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>З одного продажу</Text>
                <Text style={styles.calcBoxValue}>+{formatPrice(income.perSale)}</Text>
              </View>
              <View style={styles.calcBox}>
                <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)' }}>За місяць</Text>
                <Text style={[styles.calcBoxValue, { color: PARTNER_GLOW }]} testID="drop-month">{formatPrice(income.month)}</Text>
              </View>
            </View>
            <Text style={{ marginTop: 12, fontSize: 13, lineHeight: 18, color: 'rgba(255,255,255,0.6)' }}>
              Дроп-ціна {formatPrice(income.drop)} → продаєте за {formatPrice(income.sell)}.
            </Text>
          </GlowCard>

          {/* Як працює оплата */}
          <View>
            <SectionTitle eyebrow="Як це працює" title="Від замовлення до прибутку" />
            <Steps
              items={[
                { title: 'Розмістіть товари', text: 'Вивантажте прайс нижче й виставте товари на сайті, маркетплейсі чи в соцмережах.' },
                { title: 'Передайте замовлення', text: 'Тут, у застосунку: товари в кошик, дані клієнта, відділення і ваша ціна продажу.' },
                { title: 'Оплатіть дроп-ціну', text: `Ціна сайту +${pct}% — карткою або на рахунок ФОП. ТТН створюємо ми.` },
                { title: 'Отримайте прибуток', text: 'Відправляємо з накладеним платежем на вашу ціну. Коли клієнт забрав посилку — переказуємо гроші вам на картку.' },
              ]}
            />
          </View>

          {/* Прайс */}
          <View>
            <SectionTitle eyebrow="Прайс" title="Вивантажте товари" text={`Ціни сайту та дроп-ціни (+${pct}%) з фото, описами й посиланнями.`} />
            <PriceListCategorySheet value={priceScope} onChange={setPriceScope} />
            <View style={styles.exportRow}>
              <Pressable testID="export-csv" accessibilityRole="button" style={({ pressed }) => [styles.exportBtn, pressed && { opacity: 0.8 }]} onPress={() => openExport(PARTNER_LINKS.priceListCsv)}>
                <Ionicons name="grid" size={26} color="#1D6F42" />
                <Text style={styles.exportTitle}>Excel</Text>
                <Text style={styles.exportSub}>таблиця з фото</Text>
              </Pressable>
              <Pressable testID="export-pdf" accessibilityRole="button" style={({ pressed }) => [styles.exportBtn, pressed && { opacity: 0.8 }]} onPress={() => openExport(PARTNER_LINKS.priceListPdf)}>
                <Ionicons name="document-text" size={26} color="#E30000" />
                <Text style={styles.exportTitle}>PDF</Text>
                <Text style={styles.exportSub}>для клієнтів</Text>
              </Pressable>
              <Pressable testID="export-xml" accessibilityRole="button" style={({ pressed }) => [styles.exportBtn, pressed && { opacity: 0.8 }]} onPress={() => openExport(PARTNER_LINKS.priceListXml)}>
                <Ionicons name="code-slash" size={26} color={colors.primary} />
                <Text style={styles.exportTitle}>XML</Text>
                <Text style={styles.exportSub}>Prom, Rozetka</Text>
              </Pressable>
            </View>
            <Pressable testID="export-xml-share" accessibilityRole="button" onPress={shareFeed} hitSlop={8} style={styles.feedLink}>
              <Ionicons name="share-outline" size={17} color={colors.primary} />
              <Text style={styles.feedLinkText}>Поділитися посиланням на XML-фід</Text>
            </Pressable>
          </View>

          <View>
            <SectionTitle eyebrow="Переваги" title="Найпростіший старт" />
            <FeatureList
              items={[
                { icon: 'document-text', title: 'Без реєстрації ФОП', text: 'Посилки йдуть від нашого ФОП: ТТН, пакування й прийом оплати — на нас.' },
                { icon: 'wallet', title: 'Без вкладень', text: 'Нічого не купуєте наперед і не тримаєте залишків.' },
                { icon: 'eye-off', title: 'Без наших цін у посилці', text: 'Клієнт отримує тільки товар — ні цін, ні реклами, ні візиток.' },
                { icon: 'shield-checkmark', title: 'Гарантія та повернення', text: 'Перевірені бренди, гарантія виробника, повернення протягом 14 днів.' },
              ]}
            />
          </View>

          <View>
            <SectionTitle eyebrow="Питання" title="Відповіді на популярні питання" />
            <Faq
              items={[
                { q: 'Чи потрібно реєструвати ФОП?', a: 'Ні. Усі посилки оформлюємо та відправляємо від нашого ФОП. Вам достатньо знайти покупця й передати замовлення.' },
                { q: 'Як формується дроп-ціна?', a: `Ціна товару на сайті плюс ${pct}% за оформлення через наш ФОП, пакування й відправку. Ціну для клієнта встановлюєте самі.` },
                { q: 'Як я отримаю свої гроші?', a: 'Спочатку оплачуєте нам дроп-ціну. Ми відправляємо посилку з накладеним платежем на вашу ціну, а коли клієнт її забрав — переказуємо ці гроші вам на картку. Якщо клієнт заплатив вам наперед — відправляємо без накладеного платежу.' },
                { q: 'Що, якщо клієнт не забрав посилку?', a: 'Оплачуєте лише доставку в обидва боки за тарифами Нової Пошти. Повернення приймаємо протягом 14 днів.' },
              ]}
            />
          </View>

          <PartnerLeadForm
            type="dropshipping"
            volumes={['1–5 замовлень на день', '5–20 замовлень на день', 'Понад 20 на день']}
            channelPlaceholder="Instagram, Prom, Rozetka, власний сайт…"
            submitLabel="Почати продавати"
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
