'use client';

import { useState } from 'react';
import Link from 'next/link';
import Dropdown from '@/components/partners/Dropdown';
import { Copy, FileCode2, FileSpreadsheet, FileText, Check } from 'lucide-react';

type Cat = { slug: string; title: string };

/** Вибір категорії + вивантаження прайсу в Excel / PDF / XML (YML) */
export default function PriceListExport({ categories }: { categories: Cat[] }) {
  const [category, setCategory] = useState('');
  const [inStock, setInStock] = useState(true);
  const [copied, setCopied] = useState(false);
  const [markup, setMarkup] = useState(20);

  const qs = new URLSearchParams();
  if (category) qs.set('category', category);
  if (inStock) qs.set('inStock', '1');
  const q = qs.toString();
  const csv = `/api/dropshipping/price-list?format=csv${q ? `&${q}` : ''}`;
  const xml = `/api/dropshipping/price-list?format=xml&markup=${markup}${q ? `&${q}` : ''}`;
  const pdf = `/dropshipping/price-list${q ? `?${q}` : ''}`;

  async function copyFeed() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${xml}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Скопіюйте посилання на фід:', `${window.location.origin}${xml}`);
    }
  }

  const card = 'tile tile-hover flex flex-col p-6';

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Dropdown
          ariaLabel="Категорія прайсу"
          value={category}
          onChange={setCategory}
          options={[{ value: '', label: 'Увесь каталог' }, ...categories.map((c) => ({ value: c.slug, label: c.title }))]}
          className="w-full sm:max-w-sm"
        />
        <label className="flex cursor-pointer items-center gap-2 text-[15px] text-ink-2">
          <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} className="h-5 w-5 accent-[var(--accent)]" />
          Тільки в наявності
        </label>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <a href={csv} className={card} download>
          <FileSpreadsheet className="h-9 w-9 text-accent" strokeWidth={1.5} />
          <h3 className="mt-5 text-[19px] font-semibold">Excel</h3>
          <p className="mt-1 flex-1 text-[14px] text-ink-2">Таблиця з цінами сайту, дроп-цінами, фото й посиланнями. Відкривається в Excel і Google Таблицях.</p>
          <span className="link-more mt-4 text-[15px]">Завантажити .csv</span>
        </a>
        <Link href={pdf} target="_blank" className={card}>
          <FileText className="h-9 w-9 text-accent" strokeWidth={1.5} />
          <h3 className="mt-5 text-[19px] font-semibold">PDF-прайс</h3>
          <p className="mt-1 flex-1 text-[14px] text-ink-2">Гарний прайс для друку або відправки клієнтам у месенджери.</p>
          <span className="link-more mt-4 text-[15px]">Відкрити й зберегти PDF</span>
        </Link>
        <div className={card}>
          <FileCode2 className="h-9 w-9 text-accent" strokeWidth={1.5} />
          <h3 className="mt-5 text-[19px] font-semibold">XML для маркетплейсів</h3>
          <p className="mt-1 flex-1 text-[14px] text-ink-2">YML-фід для Prom, Rozetka, Хорошоп чи OpenCart. Ціни й наявність оновлюються щогодини.</p>
          <label className="mt-4 flex items-center justify-between gap-3 text-[14px] text-ink-2">
            Ваша наценка до дроп-ціни
            <span className="flex items-center gap-1">
              <input
                type="number"
                min={0}
                max={300}
                step={5}
                value={markup}
                onChange={(e) => setMarkup(Math.min(300, Math.max(0, Math.round(Number(e.target.value) || 0))))}
                className="field w-20 px-3! py-2! text-right"
                aria-label="Наценка у фіді, %"
              />
              %
            </span>
          </label>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
            <button type="button" onClick={copyFeed} className="link-more text-[15px]">
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Скопійовано' : 'Копіювати посилання'}
            </button>
            <a href={xml} target="_blank" rel="noopener" className="text-[15px] text-ink-2 hover:underline">Відкрити</a>
          </div>
        </div>
      </div>
    </div>
  );
}
