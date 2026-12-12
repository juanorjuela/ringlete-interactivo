// Single source of truth for SEO head tags. Plain ESM JavaScript on purpose:
// it is imported by the React app (SEOHead.tsx) and by the Node build scripts
// (scripts/prerender-seo.mjs, scripts/generate-sitemap.js), so link previews
// (WhatsApp, LinkedIn) see the same tags the app renders.

export const SITE_URL = 'https://ringlete.fun';
export const SEO_LOCALES = ['es', 'en', 'de'];
export const SEO_DEFAULT_LOCALE = 'es';
export const OG_IMAGE_PATH = '/og-image.png';
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

const OG_LOCALES = { es: 'es_CO', en: 'en_US', de: 'de_DE' };

/** Public localized routes. `path` is appended to `/<locale>`. */
export const SEO_ROUTES = [
  { id: 'home', path: '', titleKey: null, descriptionKey: 'seo.defaultDescription', indexable: true },
  { id: 'pitch', path: '/pitch', titleKey: 'seo.pitch.title', descriptionKey: 'seo.pitch.description', indexable: true },
  { id: 'texturas', path: '/texturas-percutivas', titleKey: 'seo.texturas.title', descriptionKey: 'seo.texturas.description', indexable: true },
  { id: 'ritmazoo', path: '/ritmazoo', titleKey: 'seo.ritmazoo.title', descriptionKey: 'seo.defaultDescription', indexable: true },
  // Tools: kept noindex as before; still get full OG tags for sharing.
  { id: 'qrMaker', path: '/qr-maker', titleKey: 'qrMaker.seo.title', descriptionKey: 'qrMaker.seo.description', indexable: false },
  { id: 'imageConvertor', path: '/image-convertor', titleKey: 'imageConvertor.seo.title', descriptionKey: 'imageConvertor.seo.description', indexable: false },
];

export function localizedPath(locale, route) {
  return `/${locale}${route.path}`;
}

/** Match a pathname like `/es/pitch` to { locale, route }, or null. */
export function matchSeoRoute(pathname) {
  const clean = pathname.replace(/\/+$/, '');
  const [, locale, ...rest] = clean.split('/');
  if (!SEO_LOCALES.includes(locale)) return null;
  const suffix = rest.length ? `/${rest.join('/')}` : '';
  const route = SEO_ROUTES.find((r) => r.path === suffix);
  return route ? { locale, route } : null;
}

/**
 * Build the head description for one page.
 * `t(key)` returns the translated string for `locale`.
 * `route` may be null for the generic fallback (index.html served for any URL).
 */
export function buildSeoHead({ locale, route, t }) {
  const siteName = t('seo.siteName');
  const pageTitle = route && route.titleKey ? t(route.titleKey) : null;
  const title = pageTitle ? `${pageTitle} | ${siteName}` : siteName;
  const description = t(route ? route.descriptionKey : 'seo.defaultDescription');
  const canonical = route ? `${SITE_URL}${localizedPath(locale, route)}` : null;
  const alternates = route
    ? [
        ...SEO_LOCALES.map((l) => ({ hreflang: l, href: `${SITE_URL}${localizedPath(l, route)}` })),
        { hreflang: 'x-default', href: `${SITE_URL}${localizedPath(SEO_DEFAULT_LOCALE, route)}` },
      ]
    : [];
  const ogImage = `${SITE_URL}${OG_IMAGE_PATH}`;

  return {
    lang: locale,
    title,
    description,
    canonical,
    robots: route && !route.indexable ? 'noindex, nofollow' : null,
    alternates,
    og: {
      type: 'website',
      siteName,
      title,
      description,
      url: canonical || `${SITE_URL}/`,
      image: ogImage,
      imageAlt: `${siteName} — Mejor jugando`,
      locale: OG_LOCALES[locale] || locale,
      localeAlternates: SEO_LOCALES.filter((l) => l !== locale).map((l) => OG_LOCALES[l]),
    },
    twitter: { card: 'summary_large_image', title, description, image: ogImage },
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: siteName,
        url: SITE_URL,
        logo: `${SITE_URL}/icon_ringlete_black.svg`,
        sameAs: [
          'https://www.instagram.com/ringlete_interactivo/',
          'https://co.linkedin.com/company/ringlete-interactivo',
        ],
        contactPoint: {
          '@type': 'ContactPoint',
          email: 'ringleteinteractivo@gmail.com',
          contactType: 'customer service',
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: siteName,
        url: SITE_URL,
        description: t('seo.defaultDescription'),
        inLanguage: [...SEO_LOCALES],
      },
    ],
  };
}

/** Flat list of meta/link tags (shared by Helmet and the static HTML). */
export function seoTagList(head) {
  const meta = [
    { name: 'description', content: head.description },
    ...(head.robots ? [{ name: 'robots', content: head.robots }] : []),
    { property: 'og:type', content: head.og.type },
    { property: 'og:site_name', content: head.og.siteName },
    { property: 'og:title', content: head.og.title },
    { property: 'og:description', content: head.og.description },
    { property: 'og:url', content: head.og.url },
    { property: 'og:image', content: head.og.image },
    { property: 'og:image:width', content: String(OG_IMAGE_WIDTH) },
    { property: 'og:image:height', content: String(OG_IMAGE_HEIGHT) },
    { property: 'og:image:alt', content: head.og.imageAlt },
    { property: 'og:locale', content: head.og.locale },
    ...head.og.localeAlternates.map((l) => ({ property: 'og:locale:alternate', content: l })),
    { name: 'twitter:card', content: head.twitter.card },
    { name: 'twitter:title', content: head.twitter.title },
    { name: 'twitter:description', content: head.twitter.description },
    { name: 'twitter:image', content: head.twitter.image },
  ];
  const link = [
    ...(head.canonical ? [{ rel: 'canonical', href: head.canonical }] : []),
    ...head.alternates.map((a) => ({ rel: 'alternate', hreflang: a.hreflang, href: a.href })),
  ];
  return { meta, link };
}

function escapeAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function attrs(obj) {
  return Object.entries(obj)
    .map(([k, v]) => `${k}="${escapeAttr(v)}"`)
    .join(' ');
}

/**
 * Static HTML for the head. `data-rh="true"` lets react-helmet-async adopt and
 * replace these tags on client-side navigation instead of duplicating them.
 */
export function renderSeoHeadHtml(head) {
  const { meta, link } = seoTagList(head);
  const lines = [
    `<title>${escapeAttr(head.title)}</title>`,
    ...meta.map((m) => `<meta data-rh="true" ${attrs(m)} />`),
    ...link.map((l) => `<link data-rh="true" ${attrs(l)} />`),
    ...head.jsonLd.map(
      (j) => `<script data-rh="true" type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`
    ),
  ];
  return lines.map((l) => `    ${l}`).join('\n');
}
