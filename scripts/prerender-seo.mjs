/**
 * Post-build: writes per-route HTML with real <head> tags so link previews
 * (WhatsApp, LinkedIn, Slack...) and crawlers that don't run JS see the right
 * title, description, canonical, hreflang and Open Graph tags.
 *
 * For each locale × route it writes dist/<locale><path>.html (e.g. dist/es.html,
 * dist/es/pitch.html). firebase.json `cleanUrls: true` serves /es/pitch from
 * es/pitch.html; everything else still falls back to dist/index.html (SPA).
 * The body is the same SPA shell, so React renders exactly as before.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { dirname, join } from 'path';
import { SEO_LOCALES, SEO_ROUTES, SEO_DEFAULT_LOCALE, buildSeoHead, renderSeoHeadHtml, localizedPath } from '../src/seo/seo.js';
import { translator, root } from './seo-shared.mjs';

const START = '<!-- seo:start -->';
const END = '<!-- seo:end -->';

function injectHead(html, head) {
  const a = html.indexOf(START);
  const b = html.indexOf(END);
  if (a === -1 || b === -1 || b < a) throw new Error('index.html is missing the <!-- seo:start --> / <!-- seo:end --> markers');
  const withHead = `${html.slice(0, a + START.length)}\n${renderSeoHeadHtml(head)}\n    ${html.slice(b)}`;
  return withHead.replace(/<html lang="[^"]*">/, `<html lang="${head.lang}">`);
}

function main() {
  // --source refreshes the default block in the repo's index.html (dev server).
  const sourceOnly = process.argv.includes('--source');
  const target = join(root, sourceOnly ? 'index.html' : 'dist/index.html');
  const shell = readFileSync(target, 'utf8');

  // Generic fallback (served for "/", legacy URLs and any SPA route).
  const fallback = buildSeoHead({ locale: SEO_DEFAULT_LOCALE, route: null, t: translator(SEO_DEFAULT_LOCALE) });
  writeFileSync(target, injectHead(shell, fallback), 'utf8');
  if (sourceOnly) {
    console.log('Updated default SEO block in index.html');
    return;
  }

  let count = 0;
  for (const locale of SEO_LOCALES) {
    for (const route of SEO_ROUTES) {
      const head = buildSeoHead({ locale, route, t: translator(locale) });
      const file = join(root, 'dist', `${localizedPath(locale, route)}.html`);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, injectHead(shell, head), 'utf8');
      count++;
    }
  }
  console.log(`Prerendered SEO head for ${count} routes`);
}

main();
