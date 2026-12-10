'use client';

import { useCallback, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Send } from 'lucide-react';
import Dropdown from '@/components/partners/Dropdown';
import { LEAD_VOLUMES, type LeadType } from '@/data/partnerTerms';
import {
  LEAD_FIELDS,
  LEAD_LIMITS,
  formatPhoneInput,
  validateField,
  type LeadErrors,
  type LeadField,
  type LeadInput,
} from '@/lib/partnerLead';

type Props = {
  type: LeadType;
  channelPlaceholder: string;
  submitLabel?: string;
};

const EMPTY: LeadInput = { name: '', phone: '', city: '', volume: '', channel: '', comment: '' };

export default function PartnerLeadForm({ type, channelPlaceholder, submitLabel = 'Надіслати заявку' }: Props) {
  const [values, setValues] = useState<LeadInput>(EMPTY);
  const [errors, setErrors] = useState<LeadErrors>({});
  const [touched, setTouched] = useState<Partial<Record<LeadField, boolean>>>({});
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [formError, setFormError] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const check = useCallback(
    (field: LeadField, value: string) => setErrors((e) => ({ ...e, [field]: validateField(field, value, type) })),
    [type]
  );

  function set(field: LeadField, value: string) {
    const v = field === 'phone' ? formatPhoneInput(value) : value;
    setValues((s) => ({ ...s, [field]: v }));
    // після першої спроби/виходу з поля помилка оновлюється одразу під час введення
    if (touched[field]) check(field, v);
  }

  function blur(field: LeadField) {
    setTouched((t) => ({ ...t, [field]: true }));
    check(field, values[field]);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError('');
    const next: LeadErrors = {};
    for (const f of LEAD_FIELDS) {
      const err = validateField(f, values[f], type);
      if (err) next[f] = err;
    }
    setErrors(next);
    setTouched(Object.fromEntries(LEAD_FIELDS.map((f) => [f, true])));
    const first = LEAD_FIELDS.find((f) => next[f]);
    if (first) {
      document.getElementById(`${type}-${first}`)?.focus();
      return;
    }

    setState('sending');
    try {
      const r = await fetch('/api/partners/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, type, website: honeypot }),
      });
      const json = await r.json().catch(() => ({}));
      if (r.status === 422 && json.errors) {
        setErrors(json.errors);
        setState('idle');
        return;
      }
      if (!r.ok) throw new Error(json.message || 'Не вдалося надіслати заявку');
      setState('done');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Не вдалося надіслати заявку');
      setState('idle');
    }
  }

  if (state === 'done') {
    return (
      <div className="pop-in flex flex-col items-center py-10 text-center" role="status">
        <CheckCircle2 className="h-14 w-14 text-accent" strokeWidth={1.5} />
        <h3 className="mt-5 text-[24px] font-semibold tracking-tight">Заявку отримано!</h3>
        <p className="mt-2 max-w-sm text-[15px] text-ink-2">
          Менеджер зателефонує вам протягом 30 хвилин у робочий час і погодить умови співпраці.
        </p>
      </div>
    );
  }

  const err = (f: LeadField) => (touched[f] ? errors[f] : undefined);
  const fieldCls = (f: LeadField) => `field ${err(f) ? 'border-sale! focus:shadow-[0_0_0_4px_rgb(227_0_0/0.12)]!' : ''}`;
  const describe = (f: LeadField) => (err(f) ? `${type}-${f}-error` : undefined);
  const renderErr = (f: LeadField) =>
    err(f) ? (
      <p id={`${type}-${f}-error`} className="mt-1.5 flex items-center gap-1.5 text-[13px] text-sale">
        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
        {err(f)}
      </p>
    ) : null;

  const volumeOptions = [{ value: '', label: 'Ще не знаю' }, ...LEAD_VOLUMES[type].map((v) => ({ value: v, label: v }))];

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
      <div>
        <label className="field-label" htmlFor={`${type}-name`}>Імʼя *</label>
        <input
          id={`${type}-name`}
          value={values.name}
          onChange={(e) => set('name', e.target.value)}
          onBlur={() => blur('name')}
          maxLength={LEAD_LIMITS.name}
          autoComplete="name"
          aria-invalid={!!err('name')}
          aria-describedby={describe('name')}
          className={fieldCls('name')}
          placeholder="Як до вас звертатися"
        />
        {renderErr('name')}
      </div>
      <div>
        <label className="field-label" htmlFor={`${type}-phone`}>Телефон *</label>
        <input
          id={`${type}-phone`}
          value={values.phone}
          onChange={(e) => set('phone', e.target.value)}
          onFocus={() => !values.phone && setValues((s) => ({ ...s, phone: '+380 ' }))}
          onBlur={() => {
            if (values.phone.trim() === '+380') setValues((s) => ({ ...s, phone: '' }));
            blur('phone');
          }}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          maxLength={20}
          aria-invalid={!!err('phone')}
          aria-describedby={describe('phone')}
          className={fieldCls('phone')}
          placeholder="+380 (__) ___ __ __"
        />
        {renderErr('phone')}
      </div>
      <div>
        <label className="field-label" htmlFor={`${type}-city`}>Місто</label>
        <input
          id={`${type}-city`}
          value={values.city}
          onChange={(e) => set('city', e.target.value)}
          onBlur={() => blur('city')}
          maxLength={LEAD_LIMITS.city}
          autoComplete="address-level2"
          aria-invalid={!!err('city')}
          aria-describedby={describe('city')}
          className={fieldCls('city')}
          placeholder="Київ"
        />
        {renderErr('city')}
      </div>
      <div>
        <span className="field-label" id={`${type}-volume-label`}>Орієнтовний обсяг</span>
        <Dropdown
          labelId={`${type}-volume-label`}
          value={values.volume}
          onChange={(v) => set('volume', v)}
          options={volumeOptions}
          placeholder="Ще не знаю"
          invalid={!!err('volume')}
        />
        {renderErr('volume')}
      </div>
      <div className="sm:col-span-2">
        <label className="field-label" htmlFor={`${type}-channel`}>Де продаєте</label>
        <input
          id={`${type}-channel`}
          value={values.channel}
          onChange={(e) => set('channel', e.target.value)}
          onBlur={() => blur('channel')}
          maxLength={LEAD_LIMITS.channel}
          aria-invalid={!!err('channel')}
          aria-describedby={describe('channel')}
          className={fieldCls('channel')}
          placeholder={channelPlaceholder}
        />
        {renderErr('channel')}
      </div>
      <div className="sm:col-span-2">
        <div className="flex items-baseline justify-between">
          <label className="field-label" htmlFor={`${type}-comment`}>Коментар</label>
          <span className={`text-[12px] ${values.comment.length > LEAD_LIMITS.comment * 0.9 ? 'text-sale' : 'text-ink-3'}`}>
            {values.comment.length}/{LEAD_LIMITS.comment}
          </span>
        </div>
        <textarea
          id={`${type}-comment`}
          value={values.comment}
          onChange={(e) => set('comment', e.target.value)}
          onBlur={() => blur('comment')}
          maxLength={LEAD_LIMITS.comment}
          rows={3}
          aria-invalid={!!err('comment')}
          aria-describedby={describe('comment')}
          className={`${fieldCls('comment')} resize-none`}
          placeholder="Які категорії цікавлять, питання до менеджера"
        />
        {renderErr('comment')}
      </div>

      {/* пастка для ботів: людина цього поля не бачить */}
      <input
        type="text"
        name="website"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      {formError && (
        <p className="flex items-center gap-2 rounded-xl bg-sale/5 px-4 py-3 text-[14px] text-sale sm:col-span-2" role="alert">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {formError}
        </p>
      )}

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
