/* In place editor: text marked data-edit, photos and video in data-slot frames.
   Two places it can save, same editing on the page either way:
   - inside the Claude artifact: saved to the artifact's content.json, uploads go to artifact assets
   - on the live site (GitHub Pages): open any page with ?edit, sign in with Google, edits go to Firebase
     (see cloud.js). Photos only there; videos still go through Ben. */
import { initVideos } from './interactions.js';
import { cloudOn, loadCloud, merge, connect, shrink } from './cloud.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function clean(node) {
  let out = '';
  node.childNodes.forEach((n) => {
    if (n.nodeType === 3) out += esc(n.textContent);
    else if (n.nodeType === 1) {
      const t = n.tagName;
      if (t === 'BR') out += '<br>';
      else if (t === 'EM') out += '<em>' + clean(n) + '</em>';
      else if (t === 'SPAN' && n.classList.contains('hl')) out += '<span class="hl">' + clean(n) + '</span>';
      else if (t === 'DIV' || t === 'P') out += (out ? '<br>' : '') + clean(n);
      else out += clean(n);
    }
  });
  return out;
}

const texts = () => $$('[data-edit]');
const slots = () => $$('.ph[data-slot]');
let state = { text: {}, media: {} };
let loaded = { text: {}, media: {} };
const orig = {};

function renderMedia(slot, m) {
  const pm = $('.ph-media', slot);
  $('.ph-asset', slot)?.remove(); $('.vid-toggle', slot)?.remove();
  slot.classList.toggle('has-media', !!m);
  if (!m) return;
  const video = m.kind === 'video';
  const el = document.createElement(video ? 'video' : 'img');
  el.className = 'ph-asset'; el.src = m.file ? m.file : '/_blob/' + m.id;
  if (video) { el.muted = true; el.loop = true; el.playsInline = true; el.setAttribute('playsinline', ''); el.preload = 'metadata'; }
  else { el.alt = slot.dataset.alt || ''; el.decoding = 'async'; }
  pm.appendChild(el);
  if (video) initVideos(slot.parentElement);
}

export function applyContent(c) {
  loaded = { text: { ...(c.text || {}) }, media: { ...(c.media || {}) } };
  texts().forEach((el) => { orig[el.dataset.edit] = el.id === 'statement' && el.dataset.src ? el.dataset.src : clean(el); });
  Object.entries(c.text || {}).forEach(([k, h]) => { const el = $(`[data-edit="${k}"]`); if (el && typeof h === 'string') { if (el.id === 'statement' && window.__resplitStatement) window.__resplitStatement(h); else el.innerHTML = h; state.text[k] = h; } });
  Object.entries(c.media || {}).forEach(([k, m]) => {
    const key = m.slot || k, slot = $(`.ph[data-slot="${key}"]`); if (!slot) return;
    if (m.removed) { state.media[key] = null; renderMedia(slot, null); return; }
    state.media[key] = { id: m.id, kind: m.kind, slot: key, ...(m.file ? { file: m.file } : {}), ...(m.cloud ? { cloud: true, v: m.v } : {}) };
    const cur = $('.ph-asset', slot);
    const want = m.file ? m.file : '/_blob/' + m.id;
    if (!cur || !cur.getAttribute('src') || !cur.getAttribute('src').endsWith(want.replace(/^\//, ''))) renderMedia(slot, state.media[key]);
  });
  markBlanks();
}

/* Text still waiting for real content reads like "[Length of build]". Visitors never see it: it is marked blank and
   hidden (with its row) until someone fills it in edit mode, where it shows so it can be typed over */
export function markBlanks() {
  texts().forEach((el) => el.classList.toggle('blank', /^\s*\[[^\]]*\]\s*$/.test(el.textContent || '')));
}

export async function loadContent() {
  let base = {};
  try {
    const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 1200);
    const r = await fetch('content.json', { signal: ctl.signal, cache: 'no-store' });
    clearTimeout(tm);
    if (r.ok) base = await r.json();
  } catch (e) {}
  /* on the live site, edits saved through live edit mode sit on top of the repo's content.json */
  if (!(window.claude && window.claude.use) && cloudOn) base = merge(base, await loadCloud());
  return base;
}

/* Live site edit mode: ?edit (remembered for the tab) shows a sign in bar; a listed editor gets the editor */
async function initCloudEditor() {
  const q = new URLSearchParams(location.search);
  if (q.has('edit')) sessionStorage.setItem('apex-edit', '1');
  if (!sessionStorage.getItem('apex-edit')) return;
  const bar = document.createElement('div'); bar.className = 'edbar';
  document.body.appendChild(bar);
  const exit = () => { sessionStorage.removeItem('apex-edit'); location.href = location.pathname; };
  const show = (msg, ...btns) => { bar.innerHTML = `<span class="ed-status" aria-live="polite">${msg}</span>`; btns.forEach(([t, fn, primary]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'ed-btn' + (primary ? ' primary' : ''); b.textContent = t; b.addEventListener('click', fn); bar.appendChild(b); }); };
  if (!cloudOn) { show('Live edit mode is not connected yet. Finish the Firebase setup, then reload.', ['Exit', exit]); return; }
  show('Loading edit mode…');
  const fb = await connect();
  const { editors } = await import('../data/firebase');
  let started = false;
  fb.onUser((u) => {
    if (started) return;
    if (!u) { show('Edit mode. Sign in to change photos and text.', ['Sign in with Google', () => fb.signIn().catch((e) => show('Sign in did not finish: ' + (e.code || e.message), ['Try again', () => fb.signIn()], ['Exit', exit])), true], ['Exit', exit]); return; }
    if (!editors.includes((u.email || '').toLowerCase())) { show(`${u.email} cannot edit this site.`, ['Sign out', () => fb.signOut()], ['Exit', exit]); return; }
    started = true; bar.remove();
    runEditor({
      save: (out) => fb.save(out),
      upload: async (f, key) => {
        if (!f.type.startsWith('image/')) { const e = new Error('video'); e.code = 'video_cloud'; throw e; }
        return { kind: 'image', slot: key, file: await shrink(f), fresh: true };
      },
      canUpload: true, keepRemoved: true, accept: 'image/*',
      intro: `Signed in as ${u.email}. Press Edit page to start.`,
      extra: [['Sign out', async () => { await fb.signOut(); exit(); }]],
    });
  });
}

export async function initEditor() {
  if (!window.claude || !window.claude.use) return initCloudEditor();
  const art = await window.claude.use('artifact'); if (!art) return;
  const user = await window.claude.use('user');
  if (user && typeof user.canEdit === 'function') { const ok = await user.canEdit(); if (ok === false) return; }
  const assets = await window.claude.use('assets');
  runEditor({
    save: (out) => art.publish({ 'content.json': JSON.stringify(out, null, 1) }),
    upload: async (f, key) => { const r = await assets.upload(f); return { id: r.id, kind: r.contentType.startsWith('video') ? 'video' : 'image', slot: key }; },
    canUpload: !!assets, accept: 'image/*,video/*',
    intro: assets ? 'You can edit this page.' : 'You can edit text. Photo uploads are not available in this view.',
  });
}

function runEditor(be) {
  document.documentElement.classList.add('editing');
  const assets = be.canUpload;
  const bar = document.createElement('div'); bar.className = 'edbar';
  bar.innerHTML = '<span class="ed-status" aria-live="polite"></span><button type="button" class="ed-btn">Edit page</button><button type="button" class="ed-btn primary" disabled>Save</button>';
  document.body.appendChild(bar);
  const [status, toggle, saveBtn] = [$('.ed-status', bar), ...$$('button', bar)];
  let editing = false, dirty = false, saving = false;
  const say = (t) => { status.textContent = t; };
  const markDirty = () => { dirty = true; saveBtn.disabled = false; say('Unsaved changes'); };
  (be.extra || []).forEach(([t, fn]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'ed-btn'; b.textContent = t; b.addEventListener('click', fn); bar.appendChild(b); });
  say(be.intro);

  function addUploaders() {
    slots().forEach((slot) => {
      if (slot.dataset.up) return; slot.dataset.up = '1';
      const key = slot.dataset.slot, kind = slot.dataset.kind === 'video' ? 'video' : 'image';
      const box = document.createElement('div'); box.className = 'ph-up';
      const input = document.createElement('input'); input.type = 'file'; input.hidden = true; input.accept = be.accept;
      const add = document.createElement('button'); add.type = 'button';
      const rm = document.createElement('button'); rm.type = 'button'; rm.textContent = 'Remove'; rm.className = 'rm';
      const label = () => { add.textContent = (slot.classList.contains('has-media') ? 'Replace ' : 'Add ') + kind; rm.hidden = !slot.classList.contains('has-media'); };
      label();
      add.addEventListener('click', (e) => { e.stopPropagation(); input.click(); });
      rm.addEventListener('click', (e) => { e.stopPropagation(); state.media[key] = null; renderMedia(slot, null); label(); markDirty(); });
      input.addEventListener('change', () => { const f = input.files[0]; input.value = ''; if (f) upload(f); });
      slot.addEventListener('dragover', (e) => { if (!editing) return; e.preventDefault(); slot.classList.add('drop'); });
      slot.addEventListener('dragleave', () => slot.classList.remove('drop'));
      slot.addEventListener('drop', (e) => { if (!editing) return; e.preventDefault(); slot.classList.remove('drop'); const f = [...e.dataTransfer.files].find((x) => /^(image|video)\//.test(x.type)); if (f) upload(f); else say('Drop a JPG, PNG, WebP, MP4 or WebM file.'); });
      async function upload(f) {
        say('Uploading ' + f.name + '…'); slot.classList.add('busy');
        try {
          state.media[key] = await be.upload(f, key);
          renderMedia(slot, state.media[key]); label(); markDirty(); say('Added. Press Save to keep it.');
        } catch (err) {
          const c = err && err.code;
          say(c === 'video_cloud' ? 'Videos cannot be uploaded on the live site yet. Send the video to Ben.' : c === 'too_large' || err?.message === 'too_large' ? 'That file is over 20 MB. Compress it and try again.' : c === 'unsupported_type' ? 'That file type is not supported. Use JPG, PNG, WebP, MP4 or WebM.' : c === 'rate_limited' ? 'Too many uploads at once. Wait a moment and try again.' : 'Upload failed. Try again.');
        }
        slot.classList.remove('busy');
      }
      box.append(add, rm, input);
      if (slot.classList.contains('sig-ph')) slot.parentElement.appendChild(box); else slot.appendChild(box);
    });
  }

  function setEditing(on) {
    editing = on;
    document.body.classList.toggle('editing', on);
    toggle.textContent = on ? 'Done' : 'Edit page';
    if (on) {
      const st = $('#statement');
      if (window.__stTween) { window.__stTween.scrollTrigger?.kill(); window.__stTween.kill(); window.__stTween = null; }
      if (st && st.dataset.src && $('.w', st)) st.innerHTML = state.text.statement ?? st.dataset.src;
      if (assets) addUploaders();
      say(dirty ? 'Unsaved changes' : 'Click any text to edit it. Use the buttons on each frame for photos and video.');
    } else say(dirty ? 'Unsaved changes' : 'Saved');
    texts().forEach((el) => (on ? el.setAttribute('contenteditable', 'true') : el.removeAttribute('contenteditable')));
  }

  async function save() {
    if (saving) return; saving = true; saveBtn.disabled = true; say('Saving…');
    /* Start from everything saved on every page, then apply this page's changes */
    const out = { text: { ...loaded.text }, media: { ...loaded.media } };
    texts().forEach((el) => { const k = el.dataset.edit, h = clean(el); if (h !== orig[k]) out.text[k] = h; else delete out.text[k]; });
    Object.entries(state.media).forEach(([k, m]) => { if (m) out.media[k] = m; else if (be.keepRemoved) out.media[k] = { removed: true }; else delete out.media[k]; });
    try { await be.save(out); Object.values(state.media).forEach((m) => { if (m) delete m.fresh; }); loaded = out; dirty = false; say('Saved'); }
    catch (err) {
      const c = err && err.code; saveBtn.disabled = false;
      say(c === 'permission-denied' ? 'This account cannot save changes. Sign in with an editor account.' : c === 'conflict' ? 'Someone saved a newer version. Loading it now.' : c === 'not_writer' || c === 'not_granted' ? 'You can view this page but not save changes to it.' : c === 'rate_limited' ? 'Saving too often. Wait a few seconds and press Save again.' : 'Save failed. Press Save to try again.');
    }
    saving = false;
  }

  document.addEventListener('input', (e) => { if (editing && e.target.closest('[contenteditable]')) markDirty(); });
  document.addEventListener('paste', (e) => { if (!editing || !e.target.closest?.('[contenteditable]')) return; e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); });
  document.addEventListener('keydown', (e) => {
    if (!editing) return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') { e.preventDefault(); if (dirty) save(); return; }
    const el = e.target.closest?.('[contenteditable]');
    if (el && e.key === 'Enter' && !e.shiftKey && !/^(P|Q)$/.test(el.tagName) && el.id !== 'statement') { e.preventDefault(); el.blur(); }
  });
  document.addEventListener('click', (e) => { if (!editing) return; const a = e.target.closest('a[href], button[type="submit"]'); if (a && !a.closest('.edbar')) { e.preventDefault(); e.stopPropagation(); } }, true);
  addEventListener('beforeunload', (e) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });
  toggle.addEventListener('click', () => setEditing(!editing));
  saveBtn.addEventListener('click', save);
}
