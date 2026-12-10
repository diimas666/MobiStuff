import { Pressable, Text, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { GlowCard, PARTNER_GLOW } from '../partners/PartnerUi';

/**
 * Вхід у партнерський розділ на головній: темна картка «Заробляйте з MobiStuff»
 * з двома плитками — Опт і Дропшипінг.
 */
export function PartnerTeaser({
  maxDiscount,
  onWholesale,
  onDrop,
}: {
  maxDiscount: number;
  onWholesale: () => void;
  onDrop: () => void;
}) {
  const tile = (
    testID: string,
    icon: string,
    kicker: string,
    big: string,
    sub: string,
    onPress: () => void,
    accent?: boolean,
  ) => (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={`${kicker}: ${big} ${sub}`}
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        borderRadius: 20,
        padding: 14,
        backgroundColor: accent ? PARTNER_GLOW : 'rgba(255,255,255,0.08)',
        borderWidth: accent ? 0 : 0.5,
        borderColor: 'rgba(255,255,255,0.16)',
        transform: [{ scale: pressed ? 0.97 : 1 }],
      })}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Ionicons name={icon} size={20} color={accent ? '#04150A' : PARTNER_GLOW} />
        <Ionicons name="arrow-forward" size={16} color={accent ? '#04150A' : 'rgba(255,255,255,0.6)'} />
      </View>
      <Text style={{ marginTop: 14, fontSize: 13, fontWeight: '600', color: accent ? 'rgba(4,21,10,0.7)' : 'rgba(255,255,255,0.6)' }}>{kicker}</Text>
      <Text style={{ fontSize: 26, fontWeight: '800', letterSpacing: -0.8, color: accent ? '#04150A' : '#FFFFFF' }}>{big}</Text>
      <Text style={{ fontSize: 13, lineHeight: 17, color: accent ? 'rgba(4,21,10,0.75)' : 'rgba(255,255,255,0.65)' }}>{sub}</Text>
    </Pressable>
  );

  return (
    <View style={{ marginTop: 24, marginBottom: 8 }} testID="home-partner-teaser">
      <GlowCard style={{ padding: 18 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: PARTNER_GLOW }} />
          <Text style={{ fontSize: 12, fontWeight: '700', color: PARTNER_GLOW, letterSpacing: 0.8, textTransform: 'uppercase' }}>
            MobiStuff для бізнесу
          </Text>
        </View>
        <Text style={{ marginTop: 8, fontSize: 24, lineHeight: 28, fontWeight: '800', letterSpacing: -0.6, color: '#FFFFFF' }}>
          Заробляйте разом з нами
        </Text>
        <Text style={{ marginTop: 6, fontSize: 14, lineHeight: 20, color: 'rgba(255,255,255,0.65)' }}>
          Оптові ціни для магазинів або продаж без складу — оформлення й оплата прямо в застосунку.
        </Text>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
          {tile('teaser-wholesale', 'briefcase', 'Опт', `−${maxDiscount}%`, 'від ціни сайту', onWholesale, true)}
          {tile('teaser-drop', 'cube', 'Дропшипінг', '0 ₴', 'старт без ФОП і складу', onDrop)}
        </View>
      </GlowCard>
    </View>
  );
}
