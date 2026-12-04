/* Live site edit mode storage (Firebase). Reading needs no SDK: two small REST calls, public by the rules.
   site/content holds every text edit and, for each frame, which photo goes there. A photo uploaded on the
   live site lives in media/{slot} as a resized image and is marked { cloud: true } in site/content. */
import { firebaseConfig } from '../data/firebase';

export const cloudOn = !!firebaseConfig.apiKey;
const BASE = () => `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/(default)/documents`;
const KEY = () => `key=${firebaseConfig.apiKey}`;

/* everything saved on the live site, with cloud photos filled in as data URLs. {} when off or unreachable */
export async function loadCloud() {
  if (!cloudOn) return {};
  try {
    const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 2500);
    const r = await fetch(`${BASE()}/site/content?${KEY()}`, { signal: ctl.signal, cache: 'no-store' });
    clearTimeout(tm);
    if (!r.ok) return {};
    const c = JSON.parse((await r.json()).fields?.json?.stringValue || '{}');
    const want = Object.entries(c.media || {}).filter(([, m]) => m && m.cloud).map(([k]) => k);
    if (want.length) {
      const b = await fetch(`${BASE()}:batchGet?${KEY()}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ documents: want.map((k) => `projects/${firebaseConfig.projectId}/databases/(default)/documents/media/${k}`) }) });
      if (b.ok) for (const row of await b.json()) {
        const d = row.found; if (!d) continue;
        const k = d.name.split('/').pop(), data = d.fields?.data?.stringValue;
        if (data && c.media[k]) c.media[k] = { ...c.media[k], file: data };
      }
    }
    return c;
  } catch (e) { return {}; }
}

/* the repo's content.json with the live site's edits laid over it */
export function merge(base = {}, over = {}) {
  return { text: { ...(base.text || {}), ...(over.text || {}) }, media: { ...(base.media || {}), ...(over.media || {}) } };
}

/* Sign in and return { user, ok, save, upload, signOut }. Loaded only in edit mode */
export async function connect() {
  const [{ initializeApp }, auth, fs] = await Promise.all([import('firebase/app'), import('firebase/auth'), import('firebase/firestore')]);
  const app = initializeApp({ ...firebaseConfig, authDomain: `${firebaseConfig.projectId}.firebaseapp.com` });
  const a = auth.getAuth(app), db = fs.getFirestore(app);
  return {
    onUser: (fn) => auth.onAuthStateChanged(a, fn),
    signIn: () => auth.signInWithPopup(a, new auth.GoogleAuthProvider()),
    signOut: () => auth.signOut(a),
    /* out: the full { text, media } to show. New photos (data URLs) go to media/{slot}; site/content keeps a marker */
    async save(out) {
      const media = {};
      for (const [k, m] of Object.entries(out.media || {})) {
        if (!m) continue;
        if (m.file && m.file.startsWith('data:')) {
          const v = Date.now();
          if (m.fresh) await fs.setDoc(fs.doc(db, 'media', k), { data: m.file, v });
          media[k] = { kind: 'image', slot: k, cloud: true, v: m.v || v };
        } else media[k] = m;
      }
      await fs.setDoc(fs.doc(db, 'site', 'content'), { json: JSON.stringify({ text: out.text || {}, media }), updated: Date.now() });
    },
  };
}

/* resize a photo in the browser to fit one Firestore document (under 1 MB) */
export async function shrink(file, limit = 900000, maxW = 2000) {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  let w = bmp.width, h = bmp.height, scale = Math.min(1, maxW / w), q = 0.86;
  for (let i = 0; i < 8; i++) {
    const c = document.createElement('canvas'); c.width = Math.round(w * scale); c.height = Math.round(h * scale);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const data = c.toDataURL('image/webp', q);
    if (data.length < limit) return data;
    if (q > 0.6) q -= 0.1; else scale *= 0.8;
  }
  throw new Error('too_large');
}
