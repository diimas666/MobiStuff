import { useState, type ComponentProps, type ReactNode } from 'react';
import { ActivityIndicator, LayoutAnimation, Pressable, Text, TextInput, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useThemedStyles } from '../../hooks/useThemedStyles';
import { submitPartnerLead } from '../../services/partners';
import { track } from '../../services/telemetry';
import { showToast } from '../../context/ToastContext';
import {
  formatCardInput,
  validateLead,
  type LeadErrors,
  type LeadForm,
} from '../../utils/partnerValidation';

type IconName = ComponentProps<typeof Ionicons>['name'];

/** Фірмові кольори партнерських блоків — однакові у світлій і темній темі */
export const PARTNER_DARK = '#0B1511';
export const PARTNER_GLOW = '#30D158';

/** Темна картка з зеленим «світінням» — як hero на сайті */
export function GlowCard({ children, style }: { children: ReactNode; style?: object }) {
  return (
    <View style={[{ backgroundColor: PARTNER_DARK, borderRadius: 28, overflow: 'hidden', padding: 22 }, style]}>
      <View pointerEvents="none" style={{ position: 'absolute', width: 260, height: 260, borderRadius: 130, backgroundColor: PARTNER_GLOW, opacity: 0.16, top: -120, right: -80 }} />
      <View pointerEvents="none" style={{ position: 'absolute', width: 180, height: 180, borderRadius: 90, backgroundColor: PARTNER_GLOW, opacity: 0.08, bottom: -90, left: -50 }} />
      {children}
    </View>
  );
}

export function Eyebrow({ icon, label }: { icon: IconName; label: string }) {
  return (
    <View style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.1)', borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.18)' }}>
      <Ionicons name={icon} size={14} color={PARTNER_GLOW} />
      <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '600' }}>{label}</Text>
    </View>
  );
}

export function SectionTitle({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  const { styles } = useThemedStyles(c => ({
    eyebrow: { fontSize: 13, fontWeight: '700', color: c.primary, textTransform: 'uppercase', letterSpacing: 0.6 },
    title: { marginTop: 4, fontSize: 24, fontWeight: '700', letterSpacing: -0.6, color: c.text },
    text: { marginTop: 6, fontSize: 15, lineHeight: 21, color: c.ink3 },
  }));
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={styles.eyebrow}>{eyebrow}</Text>
      <Text style={styles.title} accessibilityRole="header">{title}</Text>
      {text ? <Text style={styles.text}>{text}</Text> : null}
    </View>
  );
}

/** Вибір значення «чипами» (замість слайдера) */
export function Chips<T extends string | number>({
  options,
  value,
  onChange,
  format,
  dark,
  testIDPrefix,
}: {
  options: T[];
  value: T;
  onChange: (v: T) => void;
  format: (v: T) => string;
  dark?: boolean;
  testIDPrefix?: string;
}) {
  const { colors } = useThemedStyles(() => ({}));
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {options.map(o => {
        const active = o === value;
        return (
          <Pressable
            key={String(o)}
            testID={testIDPrefix ? `${testIDPrefix}-${o}` : undefined}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(o)}
            style={({ pressed }) => ({
              paddingHorizontal: 14,
              paddingVertical: 9,
              borderRadius: 999,
              backgroundColor: active ? PARTNER_GLOW : dark ? 'rgba(255,255,255,0.1)' : colors.card,
              borderWidth: active ? 0 : 0.5,
              borderColor: dark ? 'rgba(255,255,255,0.15)' : colors.line,
              opacity: pressed ? 0.8 : 1,
            })}>
            <Text style={{ fontSize: 15, fontWeight: '600', color: active ? '#04150A' : dark ? '#FFFFFF' : colors.text }}>{format(o)}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Steps({ items }: { items: { title: string; text: string }[] }) {
  const { styles } = useThemedStyles(c => ({
    row: { flexDirection: 'row', gap: 14 },
    rail: { alignItems: 'center', width: 34 },
    num: { width: 34, height: 34, borderRadius: 17, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' },
    numText: { color: c.onPrimary, fontWeight: '700', fontSize: 15 },
    line: { flex: 1, width: 2, backgroundColor: c.accentSoft, marginVertical: 4 },
    title: { fontSize: 17, fontWeight: '700', color: c.text, letterSpacing: -0.2 },
    text: { marginTop: 4, fontSize: 15, lineHeight: 21, color: c.ink3, marginBottom: 18 },
  }));
  return (
    <View>
      {items.map((it, i) => (
        <View key={it.title} style={styles.row}>
          <View style={styles.rail}>
            <View style={styles.num}>
              <Text style={styles.numText}>{i + 1}</Text>
            </View>
            {i < items.length - 1 ? <View style={styles.line} /> : null}
          </View>
          <View style={{ flex: 1, paddingTop: 6 }}>
            <Text style={styles.title}>{it.title}</Text>
            <Text style={styles.text}>{it.text}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

export function FeatureList({ items }: { items: { icon: IconName; title: string; text: string }[] }) {
  const { styles, colors } = useThemedStyles(c => ({
    card: { backgroundColor: c.card, borderRadius: 22, padding: 16, flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
    icon: { width: 44, height: 44, borderRadius: 14, backgroundColor: c.accentSoft, alignItems: 'center', justifyContent: 'center' },
    title: { fontSize: 16, fontWeight: '700', color: c.text },
    text: { marginTop: 3, fontSize: 14, lineHeight: 20, color: c.ink3 },
  }));
  return (
    <View style={{ gap: 10 }}>
      {items.map(it => (
        <View key={it.title} style={styles.card}>
          <View style={styles.icon}>
            <Ionicons name={it.icon} size={22} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{it.title}</Text>
            <Text style={styles.text}>{it.text}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  const { styles, colors } = useThemedStyles(c => ({
    wrap: { backgroundColor: c.card, borderRadius: 22, overflow: 'hidden' },
    row: { paddingHorizontal: 16, paddingVertical: 15, flexDirection: 'row', alignItems: 'center', gap: 10 },
    q: { flex: 1, fontSize: 16, fontWeight: '600', color: c.text },
    a: { paddingHorizontal: 16, paddingBottom: 16, marginTop: -4, fontSize: 15, lineHeight: 21, color: c.ink3 },
    divider: { height: 0.5, backgroundColor: c.line, marginLeft: 16 },
  }));
  return (
    <View style={styles.wrap}>
      {items.map((it, i) => (
        <View key={it.q}>
          {i > 0 ? <View style={styles.divider} /> : null}
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: open === i }}
            onPress={() => {
              LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
              setOpen(open === i ? null : i);
            }}
            style={styles.row}>
            <Text style={styles.q}>{it.q}</Text>
            <Ionicons name={open === i ? 'remove' : 'add'} size={20} color={colors.primary} />
          </Pressable>
          {open === i ? <Text style={styles.a}>{it.a}</Text> : null}
        </View>
      ))}
    </View>
  );
}

export function PrimaryButton({
  label,
  icon = 'arrow-forward',
  onPress,
  loading,
  disabled,
  testID,
  variant = 'primary',
}: {
  label: string;
  icon?: IconName;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  testID?: string;
  variant?: 'primary' | 'light' | 'outline';
}) {
  const { colors } = useThemedStyles(() => ({}));
  const bg = variant === 'primary' ? colors.primary : variant === 'light' ? '#FFFFFF' : 'transparent';
  const fg = variant === 'primary' ? colors.onPrimary : variant === 'light' ? '#04150A' : colors.primary;
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 52,
        borderRadius: 999,
        backgroundColor: bg,
        borderWidth: variant === 'outline' ? 1.5 : 0,
        borderColor: colors.primary,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingHorizontal: 20,
        opacity: disabled ? 0.5 : pressed ? 0.88 : 1,
        transform: [{ scale: pressed ? 0.98 : 1 }],
      })}>
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          <Text style={{ fontSize: 17, fontWeight: '600', color: fg }}>{label}</Text>
          <Ionicons name={icon} size={18} color={fg} />
        </>
      )}
    </Pressable>
  );
}

/** Поле вводу для партнерських форм */
export function PartnerField({
  label,
  error,
  ...props
}: ComponentProps<typeof TextInput> & { label: string; error?: string }) {
  const { styles, colors } = useThemedStyles(c => ({
    label: { fontSize: 13, fontWeight: '600', color: c.ink3, marginBottom: 6 },
    input: { minHeight: 48, borderRadius: 14, backgroundColor: c.screen, paddingHorizontal: 14, fontSize: 16, color: c.text, borderWidth: 1, borderColor: 'transparent' },
    inputError: { borderColor: c.sale },
    error: { marginTop: 5, fontSize: 13, color: c.sale },
  }));
  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.textMuted}
        autoCorrect={false}
        {...props}
        style={[styles.input, props.multiline && { minHeight: 90, paddingTop: 12, textAlignVertical: 'top' }, error ? styles.inputError : null]}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const emptyLead: LeadForm = { name: '', phone: '', city: '', channel: '', volume: '', comment: '' };

/** Заявка «Стати партнером» — та сама, що на сайті (летить менеджеру в Telegram) */
export function PartnerLeadForm({
  type,
  volumes,
  channelPlaceholder,
  submitLabel,
}: {
  type: 'wholesale' | 'dropshipping';
  volumes: string[];
  channelPlaceholder: string;
  submitLabel: string;
}) {
  const [form, setForm] = useState<LeadForm>(emptyLead);
  const [errors, setErrors] = useState<LeadErrors>({});
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const { styles, colors } = useThemedStyles(c => ({
    card: { backgroundColor: c.card, borderRadius: 26, padding: 18, gap: 14 },
    title: { fontSize: 22, fontWeight: '700', letterSpacing: -0.4, color: c.text },
    hint: { fontSize: 13, lineHeight: 18, color: c.ink3 },
    doneTitle: { marginTop: 12, fontSize: 22, fontWeight: '700', color: c.text, textAlign: 'center' },
    doneText: { marginTop: 6, fontSize: 15, lineHeight: 21, color: c.ink3, textAlign: 'center' },
    label: { fontSize: 13, fontWeight: '600', color: c.ink3, marginBottom: 8 },
  }));

  const set = (k: keyof LeadForm) => (v: string) => {
    setForm(f => ({ ...f, [k]: v }));
    if (errors[k]) setErrors(e => ({ ...e, [k]: undefined }));
  };

  const submit = async () => {
    const e = validateLead(form);
    setErrors(e);
    if (Object.keys(e).length) {
      showToast('Перевірте поля форми', 'info');
      return;
    }
    setSending(true);
    const r = await submitPartnerLead(type, form);
    setSending(false);
    if (!r.ok) {
      showToast(r.error, 'error');
      return;
    }
    track(type === 'wholesale' ? 'partner_lead_wholesale' : 'partner_lead_drop');
    setDone(true);
  };

  if (done) {
    return (
      <View style={[styles.card, { alignItems: 'center', paddingVertical: 32 }]} testID={`lead-done-${type}`}>
        <Ionicons name="checkmark-circle" size={60} color={colors.primary} />
        <Text style={styles.doneTitle}>Заявку отримано!</Text>
        <Text style={styles.doneText}>
          Менеджер зателефонує протягом 30 хвилин у робочий час і погодить умови співпраці.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.card} testID={`lead-form-${type}`}>
      <Text style={styles.title}>{type === 'wholesale' ? 'Заявка на опт' : 'Заявка на дропшипінг'}</Text>
      <PartnerField testID={`lead-${type}-name`} label="Імʼя *" value={form.name} onChangeText={set('name')} placeholder="Як до вас звертатися" maxLength={80} autoComplete="name" textContentType="name" error={errors.name} />
      <PartnerField testID={`lead-${type}-phone`} label="Телефон *" value={form.phone} onChangeText={v => set('phone')(v.replace(/[^\d+\s()-]/g, ''))} placeholder="+380 __ ___ __ __" keyboardType="phone-pad" maxLength={19} autoComplete="tel" textContentType="telephoneNumber" error={errors.phone} />
      <PartnerField label="Місто" value={form.city} onChangeText={set('city')} placeholder="Київ" maxLength={80} error={errors.city} />
      <View>
        <Text style={styles.label}>Орієнтовний обсяг</Text>
        <Chips options={['', ...volumes]} value={form.volume} onChange={set('volume')} format={v => v || 'Ще не знаю'} />
      </View>
      <PartnerField label="Де продаєте" value={form.channel} onChangeText={set('channel')} placeholder={channelPlaceholder} maxLength={120} autoCapitalize="none" error={errors.channel} />
      <PartnerField label="Коментар" value={form.comment} onChangeText={set('comment')} placeholder="Які категорії цікавлять, питання до менеджера" maxLength={1000} multiline error={errors.comment} />
      <PrimaryButton testID={`lead-${type}-submit`} label={submitLabel} icon="send" loading={sending} onPress={submit} />
      <Text style={styles.hint}>Без реєстрації та зобовʼязань. Передзвонимо й усе пояснимо.</Text>
    </View>
  );
}

export { formatCardInput };
