// Builds the site and copies it to the repo root for GitHub Pages.
// The Pages site lives under a subpath (/apex-builders-site/), so root links
// like "/assets/x" are rewritten to relative "assets/x".
// Leaves media/, content.json, .nojekyll and README.md at the root untouched.
import { execSync } from 'node:child_process';
import { cpSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const src = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(src, 'dist');
const root = join(src, '..');

delete process.env.APEX_TARGET;
execSync('npx astro build', { cwd: src, stdio: 'inherit', env: process.env });

const relink = (s) => s.replace(/(["( ])\/(assets|bg|brand|media)\//g, '$1$2/');

const pages = readdirSync(dist).filter((f) => f.endsWith('.html'));
for (const f of pages) writeFileSync(join(root, f), relink(readFileSync(join(dist, f), 'utf8')));

// assets/ holds hashed files only, so mirror it to drop stale bundles
rmSync(join(root, 'assets'), { recursive: true, force: true });
cpSync(join(dist, 'assets'), join(root, 'assets'), { recursive: true });
for (const d of ['bg', 'brand']) cpSync(join(dist, d), join(root, d), { recursive: true });

console.log(`build:pages copied ${pages.length} pages, assets, bg and brand to the repo root`);
