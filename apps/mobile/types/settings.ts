export type ThemeMode = 'light' | 'dark';
export type AppLanguage = 'uk' | 'en';

export type AppSettings = {
  theme: ThemeMode;
  language: AppLanguage;
  orderStatusNotifications: boolean;
  favoriteDiscountNotifications: boolean;
  promoNotifications: boolean;
  showDiscountPrices: boolean;
  saveViewedHistory: boolean;
  hapticFeedback: boolean;
};

export const DEFAULT_APP_SETTINGS: AppSettings = {
  theme: 'light',
  language: 'uk',
  orderStatusNotifications: true,
  favoriteDiscountNotifications: true,
  promoNotifications: true,
  showDiscountPrices: true,
  saveViewedHistory: true,
  hapticFeedback: true,
};

export const THEME_MODE_OPTIONS: Array<{
  id: ThemeMode;
  label: string;
  hint: string;
}> = [
  { id: 'light', label: 'Світла', hint: 'Світлий фон, як на сайті' },
  { id: 'dark', label: 'Темна', hint: 'Менше втомлює очі ввечері' },
];

export const LANGUAGE_OPTIONS: Array<{
  id: AppLanguage;
  label: string;
  hint: string;
  flag: string;
  available: boolean;
}> = [
  { id: 'uk', label: 'Українська', hint: 'Ukrainian', flag: '🇺🇦', available: true },
  { id: 'en', label: 'English', hint: 'Англійська', flag: '🇬🇧', available: false },
];
