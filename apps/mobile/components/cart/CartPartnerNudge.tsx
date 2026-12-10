import { Pressable, Text, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { nextTier, tierForUsd } from '../../config/partnerTerms';
import { usePartnerTerms } from '../../hooks/usePartnerTerms';
import { useThemedStyles } from '../../hooks/useThemedStyles';
import { formatPrice } from '../../types/catalog';
import { PARTNER_DARK, PARTNER_GLOW } from '../partners/PartnerUi';

/**
 * Підказка в кошику: якщо сума вже тягне на опт — пропонуємо оформити зі знижкою;
 * якщо близько — показуємо, скільки лишилось; інакше — тихе посилання на дропшипінг.
 */
export function CartPartnerNudge({
  total,
  onWholesaleCheckout,
  onOpenWholesale,
  onOpenDrop,
}: {
  total: number;
  onWholesaleCheckout: () => void;
  onOpenWholesale: () => void;
  onOpenDrop: () => void;
}) {
  const terms = usePartnerTerms();
  const usd = total / terms.usdRate;
  const tier = tierForUsd(terms.tiers, usd);
  const next = nextTier(terms.tiers, usd);
  const { styles, colors } = useThemedStyles(c => ({
    hot: { backgroundColor: PARTNER_DARK, borderRadius: 22, padding: 16, overflow: 'hidden' },
    hotTitle: { fontSize: 17, fontWeight: '800', color: '#FFFFFF', letterSpacing: -0.3 },
    hotText: { marginTop: 4, fontSize: 14, lineHeight: 19, color: 'rgba(255,255,255,0.7)' },
    hotBtn: { marginTop: 12, alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: PARTNER_GLOW, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 10 },
    hotBtnText: { fontSize: 15, fontWeight: '700', color: '#04150A' },
    soft: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: c.card, borderRadius: 20, padding: 14 },
    softIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: c.accentSoft, alignItems: 'center', justifyContent: 'center' },
    softTitle: { fontSize: 15, fontWeight: '700', color: c.text },
    softText: { marginTop: 2, fontSize: 13, lineHeight: 18, color: c.ink3 },
  }));

  if (tier) {
    const saved = Math.round((total * tier.discount) / 100);
    return (
      <View style={styles.hot} testID="cart-wholesale-nudge">
        <View pointerEvents="none" style={{ position: 'absolute', width: 160, height: 160, borderRadius: 80, backgroundColor: PARTNER_GLOW, opacity: 0.15, top: -70, right: -40 }} />
        <Text style={styles.hotTitle}>Ваш кошик — це вже опт</Text>
        <Text style={styles.hotText}>
          Рівень «{tier.name}»: −{tier.discount}% на все, економія {formatPrice(saved)}.
          {next ? ` Ще $${Math.ceil(next.fromUsd - usd)} — і буде −${next.discount}%.` : ''}
        </Text>
        <Pressable testID="cart-wholesale-checkout" accessibilityRole="button" onPress={onWholesaleCheckout} style={({ pressed }) => [styles.hotBtn, pressed && { opacity: 0.85 }]}>
          <Text style={styles.hotBtnText}>Оформити оптом</Text>
          <Ionicons name="arrow-forward" size={16} color="#04150A" />
        </Pressable>
      </View>
    );
  }

  const close = Boolean(next && usd >= next.fromUsd * 0.5);
  return (
    <Pressable
      testID="cart-partner-soft"
      accessibilityRole="button"
      onPress={close ? onOpenWholesale : onOpenDrop}
      style={({ pressed }) => [styles.soft, pressed && { opacity: 0.85 }]}>
      <View style={styles.softIcon}>
        <Ionicons name={close ? 'briefcase' : 'cube'} size={20} color={colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.softTitle}>
          {close && next ? `Ще $${Math.ceil(next.fromUsd - usd)} — і ціни оптові (−${next.discount}%)` : 'Продаєте аксесуари?'}
        </Text>
        <Text style={styles.softText}>
          {close ? 'Оптовим партнерам — знижка на кожен товар' : 'Дропшипінг без ФОП і складу — відправимо вашому клієнту'}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.ink3} />
    </Pressable>
  );
}
