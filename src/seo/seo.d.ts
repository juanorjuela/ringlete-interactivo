export type SeoLocale = 'es' | 'en' | 'de';

export interface SeoRoute {
  id: string;
  path: string;
  titleKey: string | null;
  descriptionKey: string;
  indexable: boolean;
}

export interface SeoHead {
  lang: string;
  title: string;
  description: string;
  canonical: string | null;
  robots: string | null;
  alternates: { hreflang: string; href: string }[];
  og: {
    type: string;
    siteName: string;
    title: string;
    description: string;
    url: string;
    image: string;
    imageAlt: string;
    locale: string;
    localeAlternates: string[];
  };
  twitter: { card: string; title: string; description: string; image: string };
  jsonLd: Record<string, unknown>[];
}

export type MetaTag = { name?: string; property?: string; content: string };
export type LinkTag = { rel: string; href: string; hreflang?: string };

export const SITE_URL: string;
export const SEO_LOCALES: SeoLocale[];
export const SEO_DEFAULT_LOCALE: SeoLocale;
export const OG_IMAGE_PATH: string;
export const OG_IMAGE_WIDTH: number;
export const OG_IMAGE_HEIGHT: number;
export const SEO_ROUTES: SeoRoute[];
export function localizedPath(locale: string, route: SeoRoute): string;
export function matchSeoRoute(pathname: string): { locale: SeoLocale; route: SeoRoute } | null;
export function buildSeoHead(args: { locale: string; route: SeoRoute | null; t: (key: string) => string }): SeoHead;
export function seoTagList(head: SeoHead): { meta: MetaTag[]; link: LinkTag[] };
export function renderSeoHeadHtml(head: SeoHead): string;
