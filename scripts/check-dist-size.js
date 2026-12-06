import { readdirSync, statSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const distDir = join(__dirname, '..', 'dist');
const MAX_BYTES = 50 * 1024 * 1024;

function walk(dir) {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walk(fullPath));
    } else {
      const size = statSync(fullPath).size;
      files.push({ path: fullPath.replace(distDir + '/', ''), size });
    }
  }
  return files;
}

function formatSize(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${bytes} B`;
}

let files;
try {
  files = walk(distDir);
} catch {
  console.error('check-dist-size: dist/ not found — run vite build first.');
  process.exit(1);
}

const total = files.reduce((sum, f) => sum + f.size, 0);
const largest = [...files].sort((a, b) => b.size - a.size).slice(0, 10);

console.log(`dist/ total: ${formatSize(total)} (${files.length} files)`);

if (total > MAX_BYTES) {
  console.error(`\nERROR: dist/ exceeds 50 MB limit (${formatSize(total)}).`);
  console.error('Largest files:');
  for (const f of largest) {
    console.error(`  ${formatSize(f.size).padStart(10)}  ${f.path}`);
  }
  process.exit(1);
}
