import type { CSSProperties } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronRight } from 'lucide-react';
import type { StorePromotion } from '@/lib/storefront';

/** Яскраві акценти світіння — щоб картка не була пласким сірим блоком */
const ACCENTS = ['#34C759', '#FF9F0A', '#5E5CE6', '#FF375F', '#0A84FF', '#64D2FF'];

/** Позиції фото товарів «віялом» (праворуч) */
const STACK = [
  'right-5 bottom-6 h-[38%] w-[34%] rotate-[6deg] z-[3] group-hover:rotate-[2deg]',
  'right-[34%] bottom-[30%] h-[28%] w-[25%] -rotate-[10deg] z-[2] group-hover:-rotate-[14deg]',
  'right-[30%] bottom-4 h-[20%] w-[18%] rotate-[12deg] z-[1] group-hover:rotate-[16deg]',
];

/** Акційні картки з адмінки: колір/фото, заголовок, підзаголовок, кнопка */
export default function PromoCards({ promotions }: { promotions: StorePromotion[] }) {
  return (
    <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-3">
      {promotions.map((p, i) => (
        <Link
          key={p.id}
          href={p.href}
          className="group relative flex aspect-[4/3] w-[82%] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-[22px] p-6 text-white sm:w-auto sm:p-7"
          style={{ backgroundColor: p.color || '#1d1d1f' }}
        >
          {p.imageUrl ? (
            <>
              <Image
                src={p.imageUrl}
                alt=""
                fill
                unoptimized
                sizes="(max-width: 640px) 82vw, 33vw"
                className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.05]"
                loading={i === 0 ? 'eager' : 'lazy'}
              />
              <span className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-black/30" />
            </>
          ) : p.productImages.length > 0 ? (
            <>
              {/* Кольорове світіння + «віяло» з фото реальних товарів акції */}
              <span aria-hidden className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full opacity-40 blur-3xl transition-transform duration-1000 group-hover:scale-110" style={{ backgroundColor: ACCENTS[i % ACCENTS.length] }} />
              <span aria-hidden className="pointer-events-none absolute -bottom-28 -left-20 h-64 w-64 rounded-full bg-black/25 blur-3xl" />
              <span aria-hidden className="promo-sheen pointer-events-none absolute inset-y-0 -left-1/3 w-1/4 skew-x-[-18deg] bg-white/15" style={{ animationDelay: `${i * 0.8}s` }} />
              {p.productImages.slice(0, 3).map((src, k) => (
                <span
                  key={src}
                  aria-hidden
                  className={`float-y pointer-events-none absolute flex items-center justify-center rounded-[20px] bg-white shadow-[0_12px_30px_rgba(0,0,0,0.28)] transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] ${STACK[k]}`}
                  style={{ '--fd': `${k * 700 + i * 300}ms` } as CSSProperties}
                >
                  <Image src={src} alt="" fill unoptimized sizes="160px" className="object-contain p-2.5" loading={i === 0 ? 'eager' : 'lazy'} />
                </span>
              ))}
            </>
          ) : (
            <span aria-hidden className="pointer-events-none absolute -right-4 -bottom-6 text-[150px] leading-none opacity-90 transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-2 group-hover:rotate-[-6deg] sm:text-[170px]">
              {p.emoji}
            </span>
          )}
          <div className="relative">
            {p.maxDiscount ? (
              <span className="mb-2 inline-flex rounded-full bg-[#ff3b30] px-2.5 py-1 text-[13px] font-bold tracking-wide">до −{p.maxDiscount}%</span>
            ) : null}
            {p.subtitle ? <p className="text-[14px] font-medium text-white/75">{p.subtitle}</p> : null}
            <h3 className="mt-1 max-w-[80%] text-[26px] leading-[1.08] font-semibold tracking-[-0.02em] sm:text-[30px]">{p.title}</h3>
          </div>
          <span className="relative inline-flex w-fit items-center gap-0.5 rounded-full bg-white/95 px-4 py-2 text-[14px] font-medium text-ink transition group-hover:bg-white">
            {p.cta || 'Дивитися'}
            <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>
      ))}
    </div>
  );
}
