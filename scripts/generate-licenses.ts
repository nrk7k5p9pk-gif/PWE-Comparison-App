/**
 * Erzeugt src/data/licenses.json: alle Pakete, die in der fertigen App stecken, mit Lizenz.
 * Aufruf: npm run licenses (nach jeder Änderung an den Abhängigkeiten).
 */
import { execSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// Nur Typen oder Build-Werkzeug – landen nicht in der App.
const SKIP = [/^@types\//, /^typescript$/, /^csstype$/];
// Laufzeit, die das Build-Plugin einfügt, ohne dass sie in „dependencies“ steht.
const EXTRA = ['workbox-window'];

interface Entry {
  name: string;
  version: string;
  license: string;
  url: string;
}

const paths = execSync('npm ls --omit=dev --all --parseable', { encoding: 'utf8' })
  .split('\n')
  .filter((p) => p.includes('node_modules'));

const names = new Set<string>(EXTRA);
for (const p of paths) names.add(p.slice(p.lastIndexOf('node_modules/') + 'node_modules/'.length));

function repoUrl(pkg: Record<string, unknown>): string {
  const repo = pkg.repository;
  const raw =
    typeof repo === 'string'
      ? repo
      : repo && typeof repo === 'object' && 'url' in repo
        ? String((repo as { url: unknown }).url)
        : typeof pkg.homepage === 'string'
          ? pkg.homepage
          : '';
  return raw
    .replace(/^git\+/, '')
    .replace(/^git:\/\//, 'https://')
    .replace(/\.git$/, '')
    .replace(/^github:/, 'https://github.com/')
    .replace(/^(?!https?:)([\w-]+\/[\w.-]+)$/, 'https://github.com/$1');
}

const entries: Entry[] = [...names]
  .filter((n) => !SKIP.some((re) => re.test(n)))
  .map((name) => {
    const file = join('node_modules', name, 'package.json');
    if (!existsSync(file)) throw new Error(`Paket nicht gefunden: ${name}`);
    const pkg = JSON.parse(readFileSync(file, 'utf8')) as Record<string, unknown>;
    return {
      name,
      version: String(pkg.version ?? ''),
      license: String(pkg.license ?? 'siehe Paket'),
      url: repoUrl(pkg),
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

writeFileSync('src/data/licenses.json', `${JSON.stringify(entries, null, 2)}\n`);
console.log(`${entries.length} Pakete in src/data/licenses.json`);
