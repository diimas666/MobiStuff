import { useEffect, useState } from 'react';
import { FALLBACK_PARTNER_TERMS, type PartnerTerms } from '../config/partnerTerms';
import { fetchPartnerTerms } from '../services/partners';

/** Умови партнерів (рівні знижок, дроп-націнка, курс $) з сервера, з запасним варіантом */
export function usePartnerTerms(): PartnerTerms {
  const [terms, setTerms] = useState<PartnerTerms>(FALLBACK_PARTNER_TERMS);
  useEffect(() => {
    let alive = true;
    fetchPartnerTerms().then(t => alive && setTerms(t));
    return () => {
      alive = false;
    };
  }, []);
  return terms;
}
