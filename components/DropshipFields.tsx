'use client';

import { useId } from 'react';
import { DROP_SERVICE_PERCENT } from '@/data/partnerTerms';
import { formatPrice } from '@/lib/format';
import { formatCard, isValidPayoutCard } from '@/lib/payoutCard';
import { normalizeUkrainianPhone } from '@/lib/phoneUtils';
import Dropdown from '@/components/partners/Dropdown';

export type DropshipValue = {
  sellerName: string;
  sellerPhone: string;
  /** Клієнт уже заплатив дропшиперу — посилка йде без накладеного платежу */
  clientPrepaid: boolean;
  /** Ціна для клієнта за все замовлення, ₴ (лише цифри) */
  price: string;
  payoutCard: string;
  payVia: 'card' | 'fop';
};

export const EMPTY_DROPSHIP: DropshipValue = { sellerName: '', sellerPhone: '', clientPrepaid: false, price: '', payoutCard: '', payVia: 'card' };

/** Перша помилка в полях дропшипера або null. Ті самі правила перевіряє сервер (lib/orders.ts) */
export function validateDropship(v: DropshipValue, dropTotal: number): string | null {
  if (v.sellerName.trim().length < 2) return 'Дропшипінг: вкажіть, від кого замовлення.';
  if (!normalizeUkrainianPhone(v.sellerPhone)) return 'Дропшипінг: перевірте ваш номер телефону. Наприклад: 0991234567.';
  if (v.clientPrepaid) return null;
  if (!v.price) return 'Дропшипінг: вкажіть ціну для клієнта.';
  if (Number(v.price) < dropTotal) return `Дропшипінг: ціна для клієнта має бути не менша за дроп-ціну (${formatPrice(dropTotal)}).`;
  if (!isValidPayoutCard(v.payoutCard.replace(/\D/g, ''))) return 'Дропшипінг: перевірте номер картки для виплати.';
  return null;
}

/** Поле partner для /api/checkout */
export const dropshipPayload = (v: DropshipValue) => ({
  type: 'drop' as const,
  payVia: v.payVia,
  sellerName: v.sellerName.trim(),
  sellerPhone: normalizeUkrainianPhone(v.sellerPhone) ?? '',
  clientPrepaid: v.clientPrepaid,
  ...(v.clientPrepaid ? {} : { codAmount: Number(v.price), payoutCard: v.payoutCard.replace(/\D/g, '') }),
});

/** Блок дропшипера в оформленні: від кого, ціна для клієнта, куди виплатити різницю */
export default function DropshipFields({ value, onChange, dropTotal }: { value: DropshipValue; onChange: (v: DropshipValue) => void; dropTotal: number }) {
  const id = useId();
  const set = (patch: Partial<DropshipValue>) => onChange({ ...value, ...patch });
  const price = Number(value.price) || 0;
  const profit = price - dropTotal;

  return (
    <div className="fade-in mt-4 rounded-2xl bg-canvas p-4 sm:p-6">
      <p className="text-[14px] leading-relaxed text-ink-2">
        Ви платите нам дроп-ціну <b className="text-ink">{formatPrice(dropTotal)}</b> (ціна сайту +{DROP_SERVICE_PERCENT}%). Ми відправляємо посилку вашому
        клієнту від нашого ФОП, без наших цін і реклами. <b className="text-ink">У кроках 1 і 2 вкажіть дані клієнта</b>, а тут — свої.
      </p>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-name`} className="field-label">Від кого (ваше ім’я або магазин)</label>
          <input id={`${id}-name`} value={value.sellerName} onChange={(e) => set({ sellerName: e.target.value })} maxLength={80} placeholder="Андрій, GadgetShop" className="field" />
        </div>
        <div>
          <label htmlFor={`${id}-phone`} className="field-label">Ваш телефон</label>
          <input
            id={`${id}-phone`}
            type="tel"
            inputMode="tel"
            value={value.sellerPhone}
            onChange={(e) => set({ sellerPhone: e.target.value })}
            onBlur={() => {
              const normalized = normalizeUkrainianPhone(value.sellerPhone);
              if (normalized) set({ sellerPhone: normalized });
            }}
            placeholder="099 123 45 67"
            className="field"
          />
        </div>

        <div className="sm:col-span-2">
          <span id={`${id}-pay-label`} className="field-label">Як платить ваш клієнт</span>
          <Dropdown
            labelId={`${id}-pay-label`}
            value={value.clientPrepaid ? 'prepaid' : 'cod'}
            onChange={(v) => set({ clientPrepaid: v === 'prepaid' })}
            options={[
              { value: 'cod', label: 'При отриманні (накладений платіж)', hint: 'Після отримання перекажемо всю суму вам на картку' },
              { value: 'prepaid', label: 'Уже заплатив мені', hint: 'Відправимо без накладеного платежу' },
            ]}
          />
        </div>

        {!value.clientPrepaid && (
          <>
            <div>
              <label htmlFor={`${id}-price`} className="field-label">Ціна для клієнта за все, ₴</label>
              <input
                id={`${id}-price`}
                inputMode="numeric"
                value={value.price}
                onChange={(e) => set({ price: e.target.value.replace(/\D/g, '').slice(0, 7) })}
                placeholder={`Від ${dropTotal}`}
                className="field"
              />
              {price > 0 && (
                <p className={`mt-1.5 text-[13px] ${profit >= 0 ? 'text-accent' : 'text-sale'}`} aria-live="polite">
                  {profit >= 0 ? `Ваш заробіток: ${formatPrice(profit)}` : `Менше за дроп-ціну ${formatPrice(dropTotal)}`}
                </p>
              )}
            </div>
            <div>
              <label htmlFor={`${id}-card`} className="field-label">Ваша картка для виплати</label>
              <input
                id={`${id}-card`}
                inputMode="numeric"
                autoComplete="off"
                value={value.payoutCard}
                onChange={(e) => set({ payoutCard: formatCard(e.target.value) })}
                placeholder="0000 0000 0000 0000"
                className="field tabular-nums"
              />
            </div>
          </>
        )}

        <div className="sm:col-span-2">
          <span id={`${id}-via-label`} className="field-label">Як ви оплатите дроп-ціну</span>
          <Dropdown
            labelId={`${id}-via-label`}
            value={value.payVia}
            onChange={(v) => set({ payVia: v === 'fop' ? 'fop' : 'card' })}
            options={[
              { value: 'card', label: 'Переказом на картку' },
              { value: 'fop', label: 'За рахунком на ФОП', hint: 'Менеджер надішле рахунок' },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
