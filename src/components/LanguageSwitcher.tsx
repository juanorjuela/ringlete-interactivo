import { useTranslation } from 'react-i18next';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { isSupportedLocale, PREFERRED_LOCALE_KEY, SUPPORTED_LOCALES } from '../i18n/config';

const LANGUAGE_LABELS: Record<string, string> = {
  en: 'ENG',
  es: 'ESP',
  de: 'DE',
};

const LanguageSwitcher = () => {
  const { i18n } = useTranslation();
  const navigate = useNavigate();
  const { locale } = useParams<{ locale?: string }>();
  const location = useLocation();
  const currentLanguage = (locale && isSupportedLocale(locale) ? locale : i18n.language) as string;

  const handleLanguageChange = (langCode: string) => {
    if (!isSupportedLocale(langCode)) return;
    try {
      localStorage.setItem(PREFERRED_LOCALE_KEY, langCode);
    } catch {
      // ignore: preference just won't persist
    }
    const parts = location.pathname.split('/').filter(Boolean);
    const hasLocalePrefix = parts.length > 0 && isSupportedLocale(parts[0]);
    const suffix = hasLocalePrefix ? parts.slice(1).join('/') : '';
    const nextPath = suffix ? `/${langCode}/${suffix}` : `/${langCode}`;
    navigate(`${nextPath}${location.search}${location.hash}`);
  };

  const overlayRoot = typeof window !== 'undefined' ? document.getElementById('ui-overlay-root') : null;

  if (!overlayRoot) return null;

  return createPortal(
    <div
      className="z-[99999] flex items-center gap-2"
      style={{
        position: 'absolute',
        zIndex: 99999,
        top: '5%',
        right: '5%',
        padding: '10px',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        fontFamily: 'JetBrains Mono',
        fontWeight: 300,
        fontStyle: 'italic',
        letterSpacing: '0.1em',
        fontSize: 14,
        pointerEvents: 'auto',
        color: 'white',
      }}
    >
      {SUPPORTED_LOCALES.map((code, idx) => (
        <span key={code}>
          <button
            onClick={() => handleLanguageChange(code)}
            className={`transition-colors ${
              currentLanguage === code
                ? 'text-white font-bold'
                : 'text-white/60 hover:text-white'
            }`}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '0',
              fontFamily: 'JetBrains Mono',
              fontWeight: currentLanguage === code ? 600 : 300,
              fontStyle: 'italic',
              letterSpacing: '0.1em',
              fontSize: 14,
              color: 'white',
            }}
            type="button"
          >
            {LANGUAGE_LABELS[code] ?? code.toUpperCase()}
          </button>
          {idx < SUPPORTED_LOCALES.length - 1 && (
            <span className="text-white/40 mx-1" style={{ userSelect: 'none' }}>
              //
            </span>
          )}
        </span>
      ))}
    </div>,
    overlayRoot
  );
};

export default LanguageSwitcher;
