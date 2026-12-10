'use client';

import { useMemo, useState } from 'react';
import { WHOLESALE_TIERS, WHOLESALE_MIN_USD, tierForUsd } from '@/data/partnerTerms';

const fmt = (n: number) => new Intl.NumberFormat('uk-UA').format(Math.round(n));

/** Калькулятор: сума замовлення → рівень, знижка, економія */
export default function WholesaleCalculator({ usdRate }: { usdRate: number }) {
  const [usd, setUsd] = useState(1000);
  const max = 5000;

  const { tier, uah, saved, next } = useMemo(() => {
    const t = tierForUsd(usd);
    const total = usd * usdRate;
    const n = WHOLESALE_TIERS.find((x) => x.fromUsd > usd) ?? null;
    return { tier: t, uah: total, saved: t ? (total * t.discount) / 100 : 0, next: n };
  }, [usd, usdRate]);

  const pct = (usd / max) * 100;

  return (
    <div className="panel p-6 sm:p-10">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[15px] font-semibold text-accent">Калькулятор вигоди</p>
          <h3 className="display-md mt-2">Скільки ви заощадите</h3>
        </div>
        <p className="text-[14px] text-ink-2">Курс для розрахунку: {usdRate.toFixed(2)} ₴/$</p>
      </div>

      <div className="mt-8">
        <div className="flex items-baseline justify-between">
          <span className="text-[14px] text-ink-2">Сума замовлення за цінами сайту</span>
          <span className="text-[28px] font-semibold tracking-tight sm:text-[34px]">${fmt(usd)}</span>
        </div>
        <input
          type="range"
          min={0}
          max={max}
          step={50}
          value={usd}
          onChange={(e) => setUsd(Number(e.target.value))}
          aria-label="Сума замовлення в доларах"
          className="mt-4 h-2 w-full cursor-pointer range-partner rounded-full"
          style={{ background: `linear-gradient(to right, var(--accent) ${pct}%, var(--line-soft) ${pct}%)` }}
        />
        <div className="relative mt-2 h-5 text-[12px] text-ink-3">
          {WHOLESALE_TIERS.map((t) => (
            <span key={t.id} className="absolute -translate-x-1/2" style={{ left: `${(t.fromUsd / max) * 100}%` }}>
              ${fmt(t.fromUsd)}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-3">
        <div className="rounded-[18px] bg-canvas p-5">
          <div className="text-[13px] text-ink-2">Ваш рівень</div>
          <div className="mt-1 text-[22px] font-semibold">{tier ? `${tier.name} · −${tier.discount}%` : 'Роздріб'}</div>
        </div>
        <div className="rounded-[18px] bg-canvas p-5">
          <div className="text-[13px] text-ink-2">Сума за цінами сайту</div>
          <div className="mt-1 text-[22px] font-semibold">{fmt(uah)} ₴</div>
        </div>
        <div className="rounded-[18px] bg-ink p-5 text-white">
          <div className="text-[13px] text-white/60">Ви економите</div>
          <div className="mt-1 text-[22px] font-semibold text-accent-bright">{fmt(saved)} ₴</div>
        </div>
      </div>

      <p className="mt-5 text-[14px] text-ink-2">
        {!tier && `Оптові ціни діють від $${WHOLESALE_MIN_USD}. Додайте ще $${fmt(WHOLESALE_MIN_USD - usd)} — і отримаєте знижку ${WHOLESALE_TIERS[0].discount}% на кожен товар.`}
        {tier && next && `Додайте ще $${fmt(next.fromUsd - usd)} до рівня «${next.name}» — знижка зросте до ${next.discount}%.`}
        {tier && !next && 'Максимальна знижка. Менеджер додатково запропонує індивідуальні ціни на топ-позиції.'}
      </p>
    </div>
  );
}
