'use client';

import { useEffect, useState } from 'react';
import { Check, ChevronDown, SlidersHorizontal, X } from 'lucide-react';

export type PriceListCategory = { slug: string; title: string; subcategories: { slug: string; title: string }[] };

type Props = {
  categories: PriceListCategory[];
  /** slug категорії або підкатегорії; '' — увесь каталог */
  value: string;
  onChange: (slug: string) => void;
  className?: string;
};

export function priceListScopeTitle(categories: PriceListCategory[], slug: string) {
  for (const c of categories) {
    if (c.slug === slug) return c.title;
    const s = c.subcategories.find((x) => x.slug === slug);
    if (s) return `${c.title} · ${s.title}`;
  }
  return 'Увесь каталог';
}

/**
 * Фільтр прайсу: кнопка з іконкою → знизу виїжджає список категорій
 * (на комп'ютері — по центру). Категорію можна розгорнути й обрати підкатегорію, напр. лише колонки.
 */
export default function PriceListCategorySheet({ categories, value, onChange, className = '' }: Props) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  const pick = (slug: string) => {
    onChange(slug);
    setOpen(false);
  };

  const row = 'flex w-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-left text-[16px] transition-colors hover:bg-black/[0.04]';

  return (
    <>
      <button
        type="button"
        onClick={() => {
          // розгортаємо категорію, у якій зараз обрана підкатегорія
          setExpanded(categories.find((c) => c.subcategories.some((s) => s.slug === value))?.slug ?? null);
          setOpen(true);
        }}
        aria-haspopup="dialog"
        className={`inline-flex min-h-12 items-center gap-3 rounded-2xl bg-white px-4 text-[16px] shadow-sm ring-1 ring-black/5 transition hover:ring-black/15 ${className}`}
      >
        <SlidersHorizontal className="h-5 w-5 shrink-0 text-accent" />
        <span className="truncate font-medium">{priceListScopeTitle(categories, value)}</span>
        <ChevronDown className="ml-auto h-4 w-4 shrink-0 text-ink-2" />
      </button>

      {open && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center print:hidden" role="dialog" aria-modal="true" aria-label="Категорія прайсу">
          <button type="button" aria-label="Закрити" className="absolute inset-0 animate-[fade-in_.2s_ease-out] bg-black/40" onClick={() => setOpen(false)} />
          <div className="relative flex max-h-[80vh] w-full animate-[sheet-up_.28s_cubic-bezier(.2,.8,.2,1)] flex-col rounded-t-[28px] bg-white pb-[env(safe-area-inset-bottom)] shadow-2xl sm:max-w-lg sm:rounded-[28px]">
            <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-black/15 sm:hidden" />
            <div className="flex items-center justify-between px-5 pt-4 pb-2">
              <div>
                <h3 className="text-[22px] font-semibold tracking-tight">Що вивантажити?</h3>
                <p className="text-[14px] text-ink-2">Увесь каталог або окрема категорія</p>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Закрити" className="rounded-full p-2 text-ink-2 hover:bg-black/5">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-y-auto overscroll-contain px-2 pb-4">
              <button type="button" className={row} onClick={() => pick('')}>
                <span className={value === '' ? 'font-semibold text-accent' : ''}>Увесь каталог</span>
                {value === '' && <Check className="h-5 w-5 text-accent" />}
              </button>
              {categories.map((c) => {
                const isOpen = expanded === c.slug;
                return (
                  <div key={c.slug} className="border-t border-black/5">
                    <div className="flex items-center">
                      <button type="button" className={`${row} flex-1`} onClick={() => pick(c.slug)}>
                        <span className={value === c.slug ? 'font-semibold text-accent' : ''}>{c.title}</span>
                        {value === c.slug && <Check className="h-5 w-5 text-accent" />}
                      </button>
                      {c.subcategories.length > 0 && (
                        <button
                          type="button"
                          aria-label={isOpen ? `Згорнути ${c.title}` : `Підкатегорії: ${c.title}`}
                          aria-expanded={isOpen}
                          onClick={() => setExpanded(isOpen ? null : c.slug)}
                          className="mr-1 rounded-full p-3 text-ink-2 hover:bg-black/5"
                        >
                          <ChevronDown className={`h-5 w-5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                        </button>
                      )}
                    </div>
                    {isOpen && (
                      <div className="pb-2 pl-4">
                        {c.subcategories.map((s) => (
                          <button key={s.slug} type="button" className={`${row} py-2.5 text-[15px]`} onClick={() => pick(s.slug)}>
                            <span className={value === s.slug ? 'font-semibold text-accent' : 'text-ink-2'}>{s.title}</span>
                            {value === s.slug && <Check className="h-5 w-5 text-accent" />}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
