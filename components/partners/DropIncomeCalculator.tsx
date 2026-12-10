'use client';

import { useMemo, useState } from 'react';
import { DROP_SERVICE_PERCENT } from '@/data/partnerTerms';

const fmt = (n: number) => new Intl.NumberFormat('uk-UA').format(Math.round(n));

function Slider({ label, value, set, min, max, step, suffix }: { label: string; value: number; set: (n: number) => void; min: number; max: number; step: number; suffix: string }) {
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="text-[14px] text-white/60">{label}</span>
        <span className="text-[20px] font-semibold">
          {fmt(value)} {suffix}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => set(Number(e.target.value))}
        aria-label={label}
        className="mt-3 h-2 w-full cursor-pointer range-partner rounded-full"
        style={{ background: `linear-gradient(to right, var(--accent-bright) ${((value - min) / (max - min)) * 100}%, rgb(255 255 255 / .15) ${((value - min) / (max - min)) * 100}%)` }}
      />
    </div>
  )
}

/** Калькулятор доходу дропшипера: середній чек, наценка, продажі в день */
export default function DropIncomeCalculator() {
  const [perDay, setPerDay] = useState(5);
  const [price, setPrice] = useState(500);
  const [markup, setMarkup] = useState(25);

  const r = useMemo(() => {
    const drop = Math.ceil(price * (1 + DROP_SERVICE_PERCENT / 100));
    const sell = Math.ceil(drop * (1 + markup / 100));
    const perItem = sell - drop;
    const month = perDay * 30;
    return { drop, sell, perItem, month, income: perItem * month };
  }, [perDay, price, markup]);

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
      <div className="space-y-7">
        <Slider label="Продажів на день" value={perDay} set={setPerDay} min={1} max={50} step={1} suffix="шт" />
        <Slider label="Ціна товару на нашому сайті" value={price} set={setPrice} min={100} max={3000} step={50} suffix="₴" />
        <Slider label="Ваша наценка" value={markup} set={setMarkup} min={10} max={80} step={5} suffix="%" />
      </div>
      <div className="rounded-[22px] bg-white/[0.06] p-6 ring-1 ring-white/10 sm:p-8">
        <div className="text-[14px] text-white/60">Ваш дохід на місяць</div>
        <div className="mt-1 text-[44px] font-semibold leading-none tracking-tight text-accent-bright sm:text-[56px]">{fmt(r.income)} ₴</div>
        <dl className="mt-7 space-y-3 text-[15px]">
          <div className="flex justify-between border-b border-white/10 pb-3">
            <dt className="text-white/60">Дроп-ціна (сайт +{DROP_SERVICE_PERCENT}%)</dt>
            <dd className="font-semibold">{fmt(r.drop)} ₴</dd>
          </div>
          <div className="flex justify-between border-b border-white/10 pb-3">
            <dt className="text-white/60">Ваша ціна для клієнта</dt>
            <dd className="font-semibold">{fmt(r.sell)} ₴</dd>
          </div>
          <div className="flex justify-between border-b border-white/10 pb-3">
            <dt className="text-white/60">Заробіток з одного товару</dt>
            <dd className="font-semibold">{fmt(r.perItem)} ₴</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-white/60">Продажів за місяць</dt>
            <dd className="font-semibold">{fmt(r.month)} шт</dd>
          </div>
        </dl>
        <p className="mt-6 text-[12px] leading-relaxed text-white/40">Розрахунок орієнтовний: без урахування реклами та повернень.</p>
      </div>
    </div>
  );
}
