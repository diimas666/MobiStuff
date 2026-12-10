'use client';

import { useState } from 'react';
import { CheckCircle2, Loader2, Send } from 'lucide-react';

type Props = {
  type: 'wholesale' | 'dropshipping';
  /** Варіанти для поля «Обсяг» */
  volumes: string[];
  channelPlaceholder: string;
  submitLabel?: string;
};

export default function PartnerLeadForm({ type, volumes, channelPlaceholder, submitLabel = 'Надіслати заявку' }: Props) {
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [error, setError] = useState('');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setState('sending');
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const r = await fetch('/api/partners/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, type }),
      });
      const json = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(json.message || 'Не вдалося надіслати заявку');
      setState('done');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не вдалося надіслати заявку');
      setState('idle');
    }
  }

  if (state === 'done') {
    return (
      <div className="pop-in flex flex-col items-center py-10 text-center">
        <CheckCircle2 className="h-14 w-14 text-accent" strokeWidth={1.5} />
        <h3 className="mt-5 text-[24px] font-semibold tracking-tight">Заявку отримано!</h3>
        <p className="mt-2 max-w-sm text-[15px] text-ink-2">
          Менеджер зателефонує вам протягом 30 хвилин у робочий час і погодить умови співпраці.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
      <div>
        <label className="field-label" htmlFor={`${type}-name`}>Імʼя *</label>
        <input id={`${type}-name`} name="name" required minLength={2} maxLength={80} autoComplete="name" className="field" placeholder="Як до вас звертатися" />
      </div>
      <div>
        <label className="field-label" htmlFor={`${type}-phone`}>Телефон *</label>
        <input id={`${type}-phone`} name="phone" required type="tel" inputMode="tel" autoComplete="tel" className="field" placeholder="+380 __ ___ __ __" />
      </div>
      <div>
        <label className="field-label" htmlFor={`${type}-city`}>Місто</label>
        <input id={`${type}-city`} name="city" maxLength={80} autoComplete="address-level2" className="field" placeholder="Київ" />
      </div>
      <div>
        <label className="field-label" htmlFor={`${type}-volume`}>Орієнтовний обсяг</label>
        <select id={`${type}-volume`} name="volume" className="field" defaultValue="">
          <option value="">Ще не знаю</option>
          {volumes.map((v) => (
            <option key={v} value={v}>{v}</option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-2">
        <label className="field-label" htmlFor={`${type}-channel`}>Де продаєте</label>
        <input id={`${type}-channel`} name="channel" maxLength={120} className="field" placeholder={channelPlaceholder} />
      </div>
      <div className="sm:col-span-2">
        <label className="field-label" htmlFor={`${type}-comment`}>Коментар</label>
        <textarea id={`${type}-comment`} name="comment" maxLength={1000} rows={3} className="field resize-none" placeholder="Які категорії цікавлять, питання до менеджера" />
      </div>
      {/* honeypot */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      {error && <p className="text-[14px] text-sale sm:col-span-2">{error}</p>}

      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[13px] text-ink-3">Без реєстрації та зобовʼязань. Передзвонимо й усе пояснимо.</p>
        <button type="submit" disabled={state === 'sending'} className="btn-primary btn-lg">
          {state === 'sending' ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
