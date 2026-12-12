import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import enTranslations from '../locales/en.json';
import esTranslations from '../locales/es.json';
import deTranslations from '../locales/de.json';

export const SUPPORTED_LOCALES = ['en', 'es', 'de'] as const;
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];
/** Fallback when the visitor's browser language is not supported. */
export const DEFAULT_LOCALE: SupportedLocale = 'es';
/** Set only when the visitor picks a language in the switcher. */
export const PREFERRED_LOCALE_KEY = 'preferredLocale';

export function isSupportedLocale(locale: string): locale is SupportedLocale {
  return SUPPORTED_LOCALES.includes(locale as SupportedLocale);
}

/** First supported language from the browser's preference list, else Spanish. */
export function detectBrowserLocale(): SupportedLocale {
  if (typeof navigator === 'undefined') return DEFAULT_LOCALE;
  const languages = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const lang of languages) {
    const base = (lang || '').toLowerCase().split('-')[0];
    if (isSupportedLocale(base)) return base;
  }
  return DEFAULT_LOCALE;
}

/** Locale for URLs without one: an explicit choice in the switcher wins, then the browser. */
export function resolveVisitorLocale(): SupportedLocale {
  try {
    const preferred = localStorage.getItem(PREFERRED_LOCALE_KEY);
    if (preferred && isSupportedLocale(preferred)) return preferred;
  } catch {
    // localStorage can be unavailable (private mode); fall through.
  }
  return detectBrowserLocale();
}

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: {
        translation: enTranslations,
      },
      es: {
        translation: esTranslations,
      },
      de: {
        translation: deTranslations,
      },
    },
    // Routes under /:locale call changeLanguage(locale); this is only the initial value.
    lng: resolveVisitorLocale(),
    fallbackLng: DEFAULT_LOCALE,
    interpolation: {
      escapeValue: false, // React already escapes values
    },
  });

export default i18n;
