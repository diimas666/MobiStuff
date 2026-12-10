'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export type DropdownOption = { value: string; label: string; hint?: string };

type Props = {
  value: string;
  onChange: (value: string) => void;
  options: DropdownOption[];
  placeholder?: string;
  /** Підпис для скрінрідерів, якщо немає видимого <label> */
  ariaLabel?: string;
  /** id видимого підпису (для aria-labelledby) */
  labelId?: string;
  invalid?: boolean;
  className?: string;
  onBlur?: () => void;
};

/**
 * Випадаючий список замість нативного <select>: анімоване меню, галочка біля вибраного,
 * керування з клавіатури (↑ ↓ Home End Enter Esc, пошук за першою літерою), закриття кліком поза меню.
 */
export default function Dropdown({ value, onChange, options, placeholder = 'Оберіть', ariaLabel, labelId, invalid, className = '', onBlur }: Props) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const id = useId();
  const selectedIndex = options.findIndex((o) => o.value === value);
  const selected = selectedIndex >= 0 ? options[selectedIndex] : null;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) {
        setOpen(false);
        onBlur?.();
      }
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open, onBlur]);

  useEffect(() => {
    if (!open || active < 0) return;
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [open, active]);

  function openMenu() {
    setActive(selectedIndex >= 0 ? selectedIndex : 0);
    setOpen(true);
  }

  function choose(i: number) {
    const o = options[i];
    if (!o) return;
    onChange(o.value);
    setOpen(false);
    buttonRef.current?.focus();
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault();
        openMenu();
      }
      return;
    }
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActive((a) => Math.min(options.length - 1, a + 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActive((a) => Math.max(0, a - 1));
        break;
      case 'Home':
        e.preventDefault();
        setActive(0);
        break;
      case 'End':
        e.preventDefault();
        setActive(options.length - 1);
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        choose(active);
        break;
      case 'Escape':
        e.preventDefault();
        setOpen(false);
        onBlur?.();
        break;
      case 'Tab':
        setOpen(false);
        onBlur?.();
        break;
      default:
        if (e.key.length === 1) {
          const ch = e.key.toLowerCase();
          const start = active + 1;
          const order = [...options.slice(start), ...options.slice(0, start)];
          const hit = order.find((o) => o.label.toLowerCase().startsWith(ch));
          if (hit) setActive(options.indexOf(hit));
        }
    }
  }

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        ref={buttonRef}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open && active >= 0 ? `${id}-opt-${active}` : undefined}
        aria-label={labelId ? undefined : ariaLabel}
        aria-labelledby={labelId}
        aria-invalid={invalid || undefined}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={onKeyDown}
        className={`field flex items-center justify-between gap-3 text-left ${open ? 'border-accent shadow-[0_0_0_4px_rgb(19_138_71/0.14)]' : ''} ${invalid ? 'border-sale!' : ''}`}
      >
        <span className={`truncate ${selected ? 'text-ink' : 'text-ink-3'}`}>{selected?.label ?? placeholder}</span>
        <ChevronDown className={`h-5 w-5 shrink-0 text-ink-3 transition-transform duration-300 ${open ? 'rotate-180 text-accent' : ''}`} />
      </button>

      <ul
        ref={listRef}
        id={`${id}-list`}
        role="listbox"
        tabIndex={-1}
        aria-labelledby={labelId}
        aria-label={labelId ? undefined : ariaLabel}
        className={`absolute right-0 left-0 z-40 mt-2 max-h-72 origin-top overflow-y-auto overscroll-contain rounded-2xl bg-white p-1.5 shadow-[0_24px_60px_-12px_rgb(0_0_0/0.28)] ring-1 ring-black/5 transition-[opacity,transform] duration-200 ease-out ${
          open ? 'visible translate-y-0 scale-100 opacity-100' : 'invisible -translate-y-1 scale-[0.98] opacity-0'
        }`}
      >
        {options.map((o, i) => {
          const isSelected = o.value === value;
          return (
            <li
              key={o.value || '__empty'}
              id={`${id}-opt-${i}`}
              data-index={i}
              role="option"
              aria-selected={isSelected}
              onPointerEnter={() => setActive(i)}
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => choose(i)}
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3.5 py-3 text-[15px] transition-colors ${
                i === active ? 'bg-canvas' : ''
              } ${isSelected ? 'font-semibold text-accent' : 'text-ink'}`}
            >
              <span className="min-w-0">
                <span className="block truncate">{o.label}</span>
                {o.hint && <span className="block text-[12px] font-normal text-ink-3">{o.hint}</span>}
              </span>
              {isSelected && <Check className="h-4 w-4 shrink-0" />}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
