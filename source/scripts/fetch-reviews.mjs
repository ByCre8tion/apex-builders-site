// Refreshes src/data/reviews.json from the Apex Builders Google Business Profile, through the Google Places API (New).
// GitHub runs it every morning (.github/workflows/google-reviews.yml). By hand, from source/:
//   GOOGLE_PLACES_API_KEY=... node scripts/fetch-reviews.mjs
// GOOGLE_PLACE_ID is optional: without it the profile is looked up by the name and address in src/data/site.ts.
// REVIEWS_FIXTURE=<file> reads a saved place response instead of calling Google, for testing without a key.
// Whether the site shows the reviews is decided in src/data/google.ts (the section appears at 8 reviews).
// The file is only rewritten when something changed, and GitHub Actions is told (changed=true or false).
// Any error exits with a failure and leaves the current file alone, so good data is never wiped.
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const src = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(src, 'src', 'data', 'reviews.json');
const site = readFileSync(join(src, 'src', 'data', 'site.ts'), 'utf8');
const ADDRESS = site.match(/address:\s*'([^']+)'/)?.[1] || '2225 W Pecos Rd, Suite 2, Chandler, AZ 85224';
const NAME = 'Apex Builders';
const FIELDS = 'id,displayName,rating,userRatingCount,reviews,googleMapsUri';

const key = process.env.GOOGLE_PLACES_API_KEY;
const fixture = process.env.REVIEWS_FIXTURE;
const fail = (msg) => { console.error(`fetch-reviews: ${msg}`); process.exit(1); };
if (!key && !fixture) fail('GOOGLE_PLACES_API_KEY is not set. Nothing was changed.');

async function api(url, init = {}, mask) {
  const res = await fetch(url, { ...init, headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': mask } });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) fail(`Google answered ${res.status}: ${body.error?.message || res.statusText}. Nothing was changed.`);
  return body;
}

/* Finds the profile by name and address when no place ID is set */
async function findPlaceId() {
  const r = await api('https://places.googleapis.com/v1/places:searchText', { method: 'POST', body: JSON.stringify({ textQuery: `${NAME}, ${ADDRESS}` }) }, 'places.id,places.displayName,places.formattedAddress');
  const found = (r.places || []).filter((p) => /apex/i.test(p.displayName?.text || ''));
  const street = ADDRESS.split(',')[0].split(' ').slice(1, 3).join(' ').toLowerCase(); /* "w pecos" */
  const city = (ADDRESS.split(',')[1] || '').trim().toLowerCase();
  const hit = found.find((p) => (p.formattedAddress || '').toLowerCase().includes(street))
    || found.find((p) => (p.formattedAddress || '').toLowerCase().includes(city))
    || (found.length === 1 ? found[0] : null);
  if (!hit) fail(`could not tell which Google profile is Apex Builders (found: ${(r.places || []).map((p) => `${p.displayName?.text} at ${p.formattedAddress}`).join('; ') || 'nothing'}). Set GOOGLE_PLACE_ID.`);
  console.log(`fetch-reviews: found ${hit.displayName?.text} at ${hit.formattedAddress}. Save this as the GOOGLE_PLACE_ID variable to skip the search: ${hit.id}`);
  return hit.id;
}

const place = fixture
  ? JSON.parse(readFileSync(fixture, 'utf8'))
  : await api(`https://places.googleapis.com/v1/places/${encodeURIComponent(process.env.GOOGLE_PLACE_ID || await findPlaceId())}?languageCode=en`, {}, FIELDS);
if (!place.id) fail('Google sent no place. Nothing was changed.');

const reviews = (place.reviews || []).map((r) => ({
  author: r.authorAttribution?.displayName || 'A Google user',
  authorUrl: r.authorAttribution?.uri || '',
  photo: r.authorAttribution?.photoUri || '',
  rating: Math.round(r.rating || 0),
  when: r.relativePublishTimeDescription || '',
  time: r.publishTime || '',
  text: (r.text?.text || r.originalText?.text || '').trim(),
  link: r.googleMapsUri || '',
}));

const next = {
  source: 'google',
  placeId: place.id,
  name: place.displayName?.text || NAME,
  rating: place.rating ?? null,
  total: place.userRatingCount ?? 0,
  mapsUrl: place.googleMapsUri || '',
  writeReviewUrl: `https://search.google.com/local/writereview?placeid=${place.id}`,
  reviews,
};

let prev = {};
try { prev = JSON.parse(readFileSync(out, 'utf8')); } catch { /* first run */ }
const { updated: _was, ...prevBody } = prev;
const changed = JSON.stringify(prevBody) !== JSON.stringify(next);
if (changed) writeFileSync(out, JSON.stringify({ ...next, updated: new Date().toISOString() }, null, 1) + '\n');
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `changed=${changed}\n`);
console.log(`fetch-reviews: ${next.name}, ${next.rating ?? 'no'} rating, ${next.total} reviews (${reviews.length} sent by Google). ${changed ? 'reviews.json updated.' : 'No change.'}`);
