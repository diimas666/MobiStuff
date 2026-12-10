import Image from 'next/image';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { brands } from '@/data/brands';

/** Заголовок секції: надпис-акцент, великий заголовок, опис праворуч */
export function SectionHead({ eyebrow, title, text, dark = false }: { eyebrow: string; title: string; text?: string; dark?: boolean }) {
  return (
    <div className="mb-8 grid gap-4 sm:mb-12 lg:grid-cols-2 lg:items-end lg:gap-12">
      <div>
        <p className={`text-[15px] font-semibold ${dark ? 'text-accent-bright' : 'text-accent'}`}>{eyebrow}</p>
        <h2 className="display-lg mt-2">{title}</h2>
      </div>
      {text && <p className={`text-[17px] leading-relaxed ${dark ? 'text-white/65' : 'text-ink-2'}`}>{text}</p>}
    </div>
  );
}

/** Мітки-показники під героєм */
export function StatRow({ items }: { items: { value: string; label: string }[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {items.map((s, i) => (
        <div key={s.label} className="tile rise px-5 py-6 sm:px-7 sm:py-8" style={{ '--d': `${i * 80}ms` } as React.CSSProperties}>
          <div className="text-[30px] font-semibold leading-none tracking-tight sm:text-[40px]">{s.value}</div>
          <div className="mt-2 text-[14px] text-ink-2">{s.label}</div>
        </div>
      ))}
    </div>
  );
}

/** Кроки з великими номерами */
export function Steps({ items }: { items: { title: string; text: string }[] }) {
  return (
    <ol className={`grid gap-4 sm:grid-cols-2 ${items.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
      {items.map((s, i) => (
        <li key={s.title} className="tile relative overflow-hidden p-6 sm:p-8">
          <span className="pointer-events-none absolute -top-4 right-3 text-[110px] font-semibold leading-none tracking-tighter text-canvas select-none">{i + 1}</span>
          <div className="relative">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-[15px] font-semibold text-white">{i + 1}</span>
            <h3 className="mt-6 text-[20px] font-semibold tracking-tight">{s.title}</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{s.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Картки з іконкою */
export function FeatureGrid({ items }: { items: { icon: React.ReactNode; title: string; text: string }[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((f) => (
        <div key={f.title} className="tile tile-hover flex flex-col p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <h3 className="text-[21px] font-semibold leading-tight tracking-tight">{f.title}</h3>
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent [&_svg]:h-6 [&_svg]:w-6 [&_svg]:stroke-[1.6]">{f.icon}</span>
          </div>
          <p className="mt-auto pt-6 text-[15px] sm:pt-10 leading-relaxed text-ink-2">{f.text}</p>
        </div>
      ))}
    </div>
  );
}

/** Логотипи брендів, що біжать стрічкою */
export function BrandMarquee() {
  const list = [...brands, ...brands];
  return (
    <div className="marquee relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
      <div className="marquee-track flex w-max">
        {list.map((b, i) => (
          <Link
            key={`${b.handle}-${i}`}
            href={`/brand/${b.handle}`}
            aria-hidden={i >= brands.length}
            tabIndex={i >= brands.length ? -1 : undefined}
            className="tile mr-4 flex h-28 w-48 shrink-0 items-center justify-center p-6 sm:h-32 sm:w-56"
          >
            <Image src={b.image} alt={b.title} width={160} height={64} loading="eager" className="max-h-14 w-auto object-contain" />
          </Link>
        ))}
      </div>
    </div>
  );
}

/** Питання-відповіді на нативних <details> — працює без JS */
export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="panel divide-y divide-line-soft px-6 sm:px-10">
      {items.map((f) => (
        <details key={f.q} className="group py-5 sm:py-6">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[17px] font-semibold sm:text-[19px] [&::-webkit-details-marker]:hidden">
            {f.q}
            <ChevronDown className="h-5 w-5 shrink-0 text-ink-3 transition-transform duration-300 group-open:rotate-180" />
          </summary>
          <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-ink-2">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
