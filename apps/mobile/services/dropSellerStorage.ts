import { getSecureItem, setSecureItem } from './secureStorage';

/** Дані дропшипера (імʼя, телефон, картка для виплат) — у Keychain, щоб не вводити щоразу */
export type DropSeller = { name: string; phone: string; card: string };

const KEY = 'drop_seller_v1';

export async function loadDropSeller(): Promise<DropSeller | null> {
  const raw = await getSecureItem(KEY);
  if (!raw) return null;
  try {
    const o = JSON.parse(raw) as Partial<DropSeller>;
    return {
      name: typeof o.name === 'string' ? o.name.slice(0, 80) : '',
      phone: typeof o.phone === 'string' ? o.phone.slice(0, 20) : '',
      card: typeof o.card === 'string' ? o.card.replace(/\D/g, '').slice(0, 16) : '',
    };
  } catch {
    return null;
  }
}

export async function saveDropSeller(seller: DropSeller): Promise<void> {
  await setSecureItem(KEY, JSON.stringify(seller));
}
