import {
  formatCardInput,
  isValidCardNumber,
  looksMalicious,
  normalizeUaPhone,
  parseMoneyInput,
  sanitizeLead,
  sanitizeText,
  validateLead,
} from '../utils/partnerValidation';
import { FALLBACK_PARTNER_TERMS, dropPriceOf, nextTier, tierForUsd } from '../config/partnerTerms';

describe('partner validation', () => {
  it('strips tags, control and bidi characters', () => {
    expect(sanitizeText('<script>alert(1)</script>Іван')).toBe('alert(1)Іван');
    expect(sanitizeText('Ів‮ан\u0000 ')).toBe('Іван');
    expect(sanitizeText('a'.repeat(500), 80)).toHaveLength(80);
  });

  it('detects injection attempts', () => {
    expect(looksMalicious('<img src=x onerror=alert(1)>')).toBe(true);
    expect(looksMalicious('javascript:alert(1)')).toBe(true);
    expect(looksMalicious('{"$ne": null}')).toBe(true);
    expect(looksMalicious('${process.env}')).toBe(true);
    expect(looksMalicious('Prom, Rozetka, Instagram @shop')).toBe(false);
  });

  it('validates the lead form', () => {
    const ok = { name: 'Олена', phone: '067 123 45 67', city: 'Київ', channel: 'Prom', volume: '', comment: '' };
    expect(validateLead(ok)).toEqual({});
    const bad = validateLead({ ...ok, name: '<b>', phone: '123', comment: '<script>x</script>' });
    expect(bad.name).toBeTruthy();
    expect(bad.phone).toBeTruthy();
    expect(bad.comment).toBeTruthy();
    expect(sanitizeLead(ok).phone).toBe('+380671234567');
  });

  it('normalizes Ukrainian phones', () => {
    expect(normalizeUaPhone('+38 (067) 123-45-67')).toBe('+380671234567');
    expect(normalizeUaPhone('671234567')).toBe('+380671234567');
    expect(normalizeUaPhone('+1 555 123 4567')).toBeNull();
  });

  it('checks card numbers with Luhn', () => {
    expect(isValidCardNumber('4111 1111 1111 1111')).toBe(true);
    expect(isValidCardNumber('4111 1111 1111 1112')).toBe(false);
    expect(formatCardInput('4111abc11111111111119')).toBe('4111 1111 1111 1111');
  });

  it('parses money input as whole hryvnias', () => {
    expect(parseMoneyInput('1 299,50')).toBe(1299);
    expect(parseMoneyInput('abc')).toBe(0);
  });
});

describe('partner terms', () => {
  const { tiers } = FALLBACK_PARTNER_TERMS;
  it('picks the tier by order sum in USD', () => {
    expect(tierForUsd(tiers, 299)).toBeNull();
    expect(tierForUsd(tiers, 300)?.discount).toBe(7);
    expect(tierForUsd(tiers, 1500)?.discount).toBe(12);
    expect(tierForUsd(tiers, 3000)?.discount).toBe(15);
    expect(nextTier(tiers, 500)?.fromUsd).toBe(1000);
  });

  it('computes drop price like the server', () => {
    expect(dropPriceOf(499, 15)).toBe(574);
  });
});
