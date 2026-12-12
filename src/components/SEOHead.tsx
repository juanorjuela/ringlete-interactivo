import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';
import { buildSeoHead, matchSeoRoute, seoTagList } from '../seo/seo';

/**
 * Per-route head tags. The same data is baked into static HTML at build time
 * (scripts/prerender-seo.mjs) so crawlers that don't run JS see it too.
 */
export default function SEOHead() {
  const { i18n } = useTranslation();
  const location = useLocation();
  const match = matchSeoRoute(location.pathname);
  if (!match) return null;

  const t = i18n.getFixedT(match.locale);
  const head = buildSeoHead({ locale: match.locale, route: match.route, t: (key) => t(key) });
  const { meta, link } = seoTagList(head);

  return (
    <Helmet htmlAttributes={{ lang: head.lang }}>
      <title>{head.title}</title>
      {meta.map((m) => (
        <meta key={`${m.name ?? m.property}:${m.content}`} {...m} />
      ))}
      {link.map((l) => (
        <link key={`${l.rel}:${l.hreflang ?? ''}`} rel={l.rel} href={l.href} hrefLang={l.hreflang} />
      ))}
      {head.jsonLd.map((j, i) => (
        <script key={i} type="application/ld+json">{JSON.stringify(j)}</script>
      ))}
    </Helmet>
  );
}
