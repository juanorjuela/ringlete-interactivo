/**
 * Build-time script: generates public/sitemap.xml and updates public/robots.txt
 * with Sitemap URL. Uses VITE_SITE_URL (or BASE_URL) from env; falls back to
 * https://ringlete-interactivo.web.app for Firebase default.
 *
 * Run before build: VITE_SITE_URL=https://yoursite.com node scripts/generate-sitemap.js
 * Or add to package.json: "prebuild": "node scripts/generate-sitemap.js"
 */
import { writeFileSync, readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const publicDir = join(root, 'public');

const BASE_URL = process.env.VITE_SITE_URL || process.env.BASE_URL || 'https://ringlete-interactivo.web.app';
const base = BASE_URL.replace(/\/$/, '');

const LOCALES = ['en', 'es', 'de'];
const PATHS = ['', '/pitch', '/qr-maker', '/texturas-percutivas'];

const urls = [];
for (const locale of LOCALES) {
  for (const path of PATHS) {
    const pathSegment = path ? `/${locale}${path}` : `/${locale}`;
    urls.push(`${base}${pathSegment}`);
  }
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url><loc>${escapeXml(url)}</loc><changefreq>weekly</changefreq></url>`).join('\n')}
</urlset>`;

function escapeXml(s) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

writeFileSync(join(publicDir, 'sitemap.xml'), sitemap, 'utf8');
console.log('Wrote public/sitemap.xml with', urls.length, 'URLs (base:', base, ')');

const robotsPath = join(publicDir, 'robots.txt');
let robots = readFileSync(robotsPath, 'utf8');
if (!robots.includes('Sitemap:')) {
  robots += `\nSitemap: ${base}/sitemap.xml\n`;
} else {
  robots = robots.replace(/Sitemap: .+/, `Sitemap: ${base}/sitemap.xml`);
}
writeFileSync(robotsPath, robots, 'utf8');
console.log('Updated public/robots.txt with Sitemap:', base + '/sitemap.xml');
