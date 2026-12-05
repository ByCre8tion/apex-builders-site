// Publishes the repo root to Firebase Hosting through the Hosting REST API.
// Used by .github/workflows/firebase-deploy.yml with a short lived token from keyless Google sign in,
// because the firebase CLI does not accept keyless (Workload Identity) credentials.
// Usage: ACCESS_TOKEN=... node firebase/deploy.mjs <siteId>
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';

const site = process.argv[2];
const token = process.env.ACCESS_TOKEN;
if (!site || !token) throw new Error('Need a site id and ACCESS_TOKEN');
const root = process.cwd();
const cfg = JSON.parse(readFileSync(join(root, 'firebase.json'), 'utf8')).hosting;
const API = 'https://firebasehosting.googleapis.com/v1beta1';
const auth = { Authorization: `Bearer ${token}`, 'x-goog-user-project': process.env.PROJECT_ID || site };

async function call(method, url, body, extra = {}) {
  const res = await fetch(url, {
    method,
    headers: { ...auth, ...(body && !Buffer.isBuffer(body) ? { 'Content-Type': 'application/json' } : {}), ...extra },
    body: body == null ? undefined : Buffer.isBuffer(body) ? body : JSON.stringify(body),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${url} ${res.status}: ${text}`);
  return text ? JSON.parse(text) : {};
}

// Files to publish: everything in the root except what firebase.json ignores.
const skipTop = new Set(['firebase.json', '.firebaserc', 'source', 'integrations', 'firebase', 'README.md', 'node_modules']);
function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    if (name.startsWith('.') || name === 'node_modules') continue;
    const full = join(dir, name);
    if (dir === root && skipTop.has(name)) continue;
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

const files = {};
const blobs = {};
for (const full of walk(root)) {
  const path = '/' + relative(root, full).split(sep).join('/');
  const gz = gzipSync(readFileSync(full), { level: 9 });
  const hash = createHash('sha256').update(gz).digest('hex');
  files[path] = hash;
  blobs[hash] = gz;
}
console.log(`${Object.keys(files).length} files`);

// Make sure the default site exists (a brand new project has none until Hosting is opened once).
try {
  await call('GET', `${API}/sites/${site}`);
} catch (e) {
  if (!String(e.message).includes(' 404')) throw e;
  console.log('Creating site', site);
  await call('POST', `${API}/projects/${process.env.PROJECT_ID || site}/sites?siteId=${site}`, {});
}

const headers = (cfg.headers || []).map((h) => ({
  glob: h.source,
  headers: Object.fromEntries(h.headers.map((x) => [x.key, x.value])),
}));
const version = await call('POST', `${API}/sites/${site}/versions`, { config: { headers } });
console.log('Version', version.name);

const pop = await call('POST', `${API}/${version.name}:populateFiles`, { files });
const need = pop.uploadRequiredHashes || [];
console.log(`Uploading ${need.length} new files`);
for (let i = 0; i < need.length; i += 8) {
  await Promise.all(
    need.slice(i, i + 8).map((h) =>
      call('POST', `${pop.uploadUrl}/${h}`, blobs[h], { 'Content-Type': 'application/octet-stream' })
    )
  );
}

await call('PATCH', `${API}/${version.name}?update_mask=status`, { status: 'FINALIZED' });
const release = await call('POST', `${API}/sites/${site}/releases?versionName=${encodeURIComponent(version.name)}`, {
  message: process.env.GITHUB_SHA ? `GitHub ${process.env.GITHUB_SHA.slice(0, 7)}` : 'Manual deploy',
});
console.log('Released', release.name, `https://${site}.web.app`);
