// Node-side helpers for the SEO build scripts (reads locale JSON files).
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { SEO_LOCALES } from '../src/seo/seo.js';

export const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const messages = Object.fromEntries(
  SEO_LOCALES.map((l) => [l, JSON.parse(readFileSync(join(root, 'src/locales', `${l}.json`), 'utf8'))])
);

export function translator(locale) {
  return (key) => {
    const value = key.split('.').reduce((obj, part) => (obj == null ? undefined : obj[part]), messages[locale]);
    if (typeof value !== 'string') throw new Error(`Missing translation "${key}" for locale "${locale}"`);
    return value;
  };
}
