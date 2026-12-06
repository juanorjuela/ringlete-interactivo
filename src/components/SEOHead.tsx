import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { useParams, useLocation } from 'react-router-dom';
import { SUPPORTED_LOCALES, DEFAULT_LOCALE, isSupportedLocale } from '../i18n/config';

const BASE_URL = (import.meta.env.VITE_SITE_URL as string) || (typeof window !== 'undefined' ? window.location.origin : '');

function getCanonicalPath(locale: string, isPitch: boolean): string {
  const path = isPitch ? `/${locale}/pitch` : `/${locale}`;
  return path;
}

function getOgLocale(locale: string): string {
  const map: Record<string, string> = { en: 'en_US', es: 'es_ES', de: 'de_DE' };
  return map[locale] || locale;
}

export default function SEOHead() {
  const { t } = useTranslation();
  const { locale: paramLocale } = useParams<{ locale: string }>();
  const location = useLocation();
  const locale = paramLocale && isSupportedLocale(paramLocale) ? paramLocale : DEFAULT_LOCALE;
  const isPitch = location.pathname.endsWith('/pitch');

  const siteName = t('seo.siteName');
  const description = isPitch ? t('seo.pitch.description') : t('seo.defaultDescription');
  const title = isPitch ? `${siteName} | ${t('seo.pitch.title')}` : siteName;

  const canonicalPath = getCanonicalPath(locale, isPitch);
  const canonicalUrl = BASE_URL ? `${BASE_URL.replace(/\/$/, '')}${canonicalPath}` : '';

  const ogImageUrl = BASE_URL ? `${BASE_URL.replace(/\/$/, '')}/og-image.png` : '';
  const siteUrl = BASE_URL ? BASE_URL.replace(/\/$/, '') : '';

  const organizationJsonLd = siteUrl
    ? {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: siteName,
        url: siteUrl,
        logo: siteUrl + '/icon_ringlete_black.svg',
        sameAs: [
          'https://www.instagram.com/ringlete_interactivo/',
          'https://co.linkedin.com/company/ringlete-interactivo',
        ],
        contactPoint: {
          '@type': 'ContactPoint',
          email: 'ringleteinteractivo@gmail.com',
          contactType: 'customer service',
        },
      }
    : null;

  const websiteJsonLd = siteUrl
    ? {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: siteName,
        url: siteUrl,
        description: t('seo.defaultDescription'),
        inLanguage: [...SUPPORTED_LOCALES],
      }
    : null;

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />

      {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}

      {SUPPORTED_LOCALES.map((loc) => {
        const path = getCanonicalPath(loc, isPitch);
        const href = BASE_URL ? `${BASE_URL.replace(/\/$/, '')}${path}` : path;
        return (
          <link
            key={loc}
            rel="alternate"
            hrefLang={loc}
            href={href}
          />
        );
      })}
      {BASE_URL && (
        <link
          rel="alternate"
          hrefLang="x-default"
          href={`${BASE_URL.replace(/\/$/, '')}${getCanonicalPath(DEFAULT_LOCALE, isPitch)}`}
        />
      )}

      {canonicalUrl && (
        <>
          <meta property="og:url" content={canonicalUrl} />
          <meta property="og:type" content="website" />
          <meta property="og:title" content={title} />
          <meta property="og:description" content={description} />
          <meta property="og:locale" content={getOgLocale(locale)} />
          {SUPPORTED_LOCALES.filter((l) => l !== locale).map((l) => (
            <meta key={l} property="og:locale:alternate" content={getOgLocale(l)} />
          ))}
          {ogImageUrl && <meta property="og:image" content={ogImageUrl} />}
        </>
      )}

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      {ogImageUrl && <meta name="twitter:image" content={ogImageUrl} />}

      {organizationJsonLd && (
        <script type="application/ld+json">{JSON.stringify(organizationJsonLd)}</script>
      )}
      {websiteJsonLd && (
        <script type="application/ld+json">{JSON.stringify(websiteJsonLd)}</script>
      )}
    </Helmet>
  );
}
