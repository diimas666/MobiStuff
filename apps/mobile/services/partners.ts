import { api } from '../config/api';
import { FALLBACK_PARTNER_TERMS, type PartnerTerms, type WholesaleTier } from '../config/partnerTerms';
import { sanitizeLead, type LeadForm } from '../utils/partnerValidation';

let cache: PartnerTerms | null = null;

const num = (v: unknown, min: number, max: number) =>
  typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max ? v : null;
const text = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');

/** Відповідь сервера теж перевіряємо: беремо лише очікувані поля в розумних межах */
function parseTerms(raw: unknown): PartnerTerms | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const tiers: WholesaleTier[] = Array.isArray(r.tiers)
    ? r.tiers
        .slice(0, 6)
        .map(t => {
          const o = (t ?? {}) as Record<string, unknown>;
          const fromUsd = num(o.fromUsd, 1, 1_000_000);
          const discount = num(o.discount, 0, 50);
          if (fromUsd === null || discount === null) return null;
          return {
            id: text(o.id, 20) || String(fromUsd),
            name: text(o.name, 30),
            fromUsd,
            discount,
            note: text(o.note, 120),
            perks: Array.isArray(o.perks) ? o.perks.slice(0, 5).map(p => text(p, 80)).filter(Boolean) : [],
          };
        })
        .filter((t): t is WholesaleTier => t !== null)
    : [];
  const dropPercent = num(r.dropPercent, 0, 100);
  const usdRate = num(r.usdRate, 10, 200);
  if (!tiers.length || dropPercent === null || usdRate === null) return null;
  return { tiers, dropPercent, usdRate };
}

export async function fetchPartnerTerms(): Promise<PartnerTerms> {
  if (cache) return cache;
  try {
    const res = await api.partnerTerms();
    if (res.ok) {
      const parsed = parseTerms(await res.json());
      if (parsed) {
        cache = parsed;
        return parsed;
      }
    }
  } catch {
    // офлайн — запасні умови
  }
  return FALLBACK_PARTNER_TERMS;
}

export type LeadResult = { ok: true } | { ok: false; error: string };

/** Заявка «Стати партнером» → менеджеру в Telegram */
export async function submitPartnerLead(type: 'wholesale' | 'dropshipping', form: LeadForm): Promise<LeadResult> {
  try {
    const res = await api.partnerLead({ ...sanitizeLead(form), type, source: 'app' });
    const data = (await res.json().catch(() => ({}))) as { message?: unknown };
    if (!res.ok) {
      const msg = typeof data.message === 'string' ? data.message.slice(0, 200) : '';
      return {
        ok: false,
        error: msg || (res.status === 429 ? 'Забагато заявок. Спробуйте за кілька хвилин.' : 'Не вдалося надіслати заявку'),
      };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: 'Немає звʼязку з сервером. Перевірте інтернет.' };
  }
}
