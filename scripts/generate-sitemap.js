/**
 * Build-time script: generates public/sitemap.xml (with hreflang alternates)
 * and public/robots.txt from the shared SEO route list (src/seo/seo.js).
 * Only indexable routes are listed (the QR maker and image convertor tools are noindex).
 * Override the domain with VITE_SITE_URL if ever needed.
 */
import { writeFileSync } from 'fs';
import { join } from 'path';
import { SEO_LOCALES, SEO_ROUTES, SEO_DEFAULT_LOCALE, SITE_URL, localizedPath } from '../src/seo/seo.js';
import { root } from './seo-shared.mjs';

const base = (process.env.VITE_SITE_URL || SITE_URL).replace(/\/$/, '');
const publicDir = join(root, 'public');

function escapeXml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

const entries = [];
for (const route of SEO_ROUTES.filter((r) => r.indexable)) {
  const alternates = [
    ...SEO_LOCALES.map((l) => [l, `${base}${localizedPath(l, route)}`]),
    ['x-default', `${base}${localizedPath(SEO_DEFAULT_LOCALE, route)}`],
  ];
  for (const locale of SEO_LOCALES) {
    entries.push(
      [
        '  <url>',
        `    <loc>${escapeXml(`${base}${localizedPath(locale, route)}`)}</loc>`,
        ...alternates.map(([hl, href]) => `    <xhtml:link rel="alternate" hreflang="${hl}" href="${escapeXml(href)}"/>`),
        '    <changefreq>weekly</changefreq>',
        '  </url>',
      ].join('\n')
    );
  }
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>
`;
writeFileSync(join(publicDir, 'sitemap.xml'), sitemap, 'utf8');
console.log('Wrote public/sitemap.xml with', entries.length, 'URLs (base:', base, ')');

const robots = `User-agent: *
Allow: /

Sitemap: ${base}/sitemap.xml
`;
writeFileSync(join(publicDir, 'robots.txt'), robots, 'utf8');
console.log('Wrote public/robots.txt');
