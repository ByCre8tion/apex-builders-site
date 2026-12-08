/* Interactions that work with or without motion: menu, nav, accordions, form, reviews, panels, gallery viewer, video */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initInteractions() {
  if (!document.documentElement.lang) document.documentElement.lang = 'en';

  /* Button labels roll on hover: wrap each button's words once, the CSS in site.css does the rest */
  $$('.btn').forEach((b) => {
    if ($('.roll', b)) return;
    [...b.childNodes].forEach((n) => {
      const t = n.nodeType === 3 ? n.textContent.trim() : '';
      if (!t) return;
      const r = document.createElement('span'); r.className = 'roll';
      const i = document.createElement('span'); i.dataset.t = t; i.textContent = t;
      r.appendChild(i); n.replaceWith(r);
    });
  });

  /* Theme switch: light by default, dark when the visitor turns it on (remembered on this device) */
  /* light or dark follows the visitor's device; see the inline script in Base.astro */
  /* Menu sheet */
  const menuBtn = $('#menuBtn'), sheet = $('#sheet'), behind = [$('main'), $('footer'), $('.skip-link')];
  function setMenu(open, refocus) {
    document.body.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', open);
    $('.mb-label', menuBtn).textContent = open ? 'Close' : 'Menu';
    sheet.setAttribute('aria-hidden', !open);
    behind.forEach((el) => el && (el.inert = open));
    if (window.__lenis) open ? window.__lenis.stop() : window.__lenis.start();
    if (open) setTimeout(() => $('a', sheet).focus({ preventScroll: true }), 60);
    else if (refocus) menuBtn.focus();
  }
  menuBtn.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open'), true));
  $$('a', sheet).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) setMenu(false, true); });

  /* Nav turns white as soon as the hero's words reach it, so the bar never sits over the logo or the buttons */
  const nav = $('#nav'), hero = $('.hero');
  if (hero) {
    const words = $('.hero-content', hero) || hero;
    let at = 0;
    const measure = () => { at = words.getBoundingClientRect().top + scrollY - nav.offsetHeight - 8; };
    const solid = () => nav.classList.toggle('solid', scrollY > at);
    measure(); solid();
    addEventListener('scroll', solid, { passive: true });
    addEventListener('resize', () => { measure(); solid(); });
    addEventListener('load', () => { measure(); solid(); });
  }
  else nav.classList.add('solid');

  /* Home page: the menu underline follows the section you are reading, and menu links scroll to their section */
  const ind = $('.nav-ind');
  const pairs = hero && ind ? $$('.nav-links a[data-sec]').map((a) => ({ a, s: document.getElementById(a.dataset.sec) })).filter((p) => p.s) : [];
  if (pairs.length) {
    let cur = null;
    const place = (a) => {
      pairs.forEach((p) => p.a.classList.toggle('is-here', p.a === a));
      if (!a) { ind.classList.remove('on'); return; }
      const first = !ind.classList.contains('on');
      if (first) ind.style.transition = 'none';
      const pad = parseFloat(getComputedStyle(a).paddingLeft); ind.style.setProperty('--x', `${a.offsetLeft + pad}px`); ind.style.setProperty('--w', a.offsetWidth - pad * 2);
      if (first) { ind.offsetWidth; ind.style.transition = ''; }
      ind.classList.add('on');
    };
    let lock = null; /* while a menu click glides down the page, the underline holds on the link you chose */
    const spy = () => {
      if (lock) return;
      const line = innerHeight * 0.4; let hit = null;
      pairs.forEach(({ a, s }) => { const r = s.getBoundingClientRect(); if (r.top <= line && r.bottom > line) hit = a; });
      if (hit !== cur) { cur = hit; place(hit); }
    };
    addEventListener('scroll', spy, { passive: true });
    addEventListener('resize', () => { cur = null; ind.classList.remove('on'); spy(); });
    spy();
    window.__navHold = (a) => {
      cur = a; place(a); clearTimeout(lock);
      const s = document.getElementById(a.dataset.sec), g = window.__glide ? window.__glide(s) : { duration: 1 };
      lock = setTimeout(() => { lock = null; spy(); }, g.duration * 1000 + 80);
    };
  }

  /* Every menu link scrolls to its home page section. On the home page it glides there; from any other page
     it goes home first and glides down once the page is in, so the menu always moves the same way */
  const glideTo = (s) => {
    const g = window.__glide ? window.__glide(s) : { duration: 1 };
    if (window.__lenis) window.__lenis.scrollTo(s, { offset: -72, ...g }); else s.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    history.replaceState(null, '', `#${s.id}`);
  };
  const hold = (sec) => { const twin = $(`.nav-links a[data-sec="${sec}"]`); if (twin && window.__navHold) window.__navHold(twin); };
  $$('a[data-sec]').forEach((a) => a.addEventListener('click', (e) => {
    if (document.body.classList.contains('editing') || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    /* a section on this page (the contact form is on every page) glides here; anything else goes home first */
    const s = document.getElementById(a.dataset.sec);
    e.preventDefault();
    if (s) {
      hold(a.dataset.sec);
      /* from the phone menu, wait for the sheet to close and the page to unlock */
      setTimeout(() => glideTo(s), a.closest('#sheet') ? 120 : 0);
    } else {
      try { sessionStorage.setItem('apex-to', a.dataset.sec); } catch (err) { /* private mode */ }
      location.href = 'index.html';
    }
  }));
  if (hero) {
    let to = null;
    try { to = sessionStorage.getItem('apex-to'); sessionStorage.removeItem('apex-to'); } catch (err) { /* private mode */ }
    const s = to && document.getElementById(to);
    if (s) {
      scrollTo(0, 0);
      setTimeout(() => { hold(to); glideTo(s); }, reduce ? 0 : 450);
    }
  }

  /* Services accordion */
  const strips = $$('#strips .strip');
  strips.forEach((s) => {
    const open = () => strips.forEach((o) => o.classList.toggle('is-open', o === s));
    s.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') open(); });
    s.addEventListener('focusin', open);
    s.addEventListener('click', open);
  });

  /* FAQ */
  $$('.qa').forEach((q) => {
    const b = $('button', q);
    b.addEventListener('click', () => {
      const isOpen = q.classList.toggle('open');
      b.setAttribute('aria-expanded', isOpen);
      setTimeout(() => window.ScrollTrigger && window.ScrollTrigger.refresh(), 500);
    });
  });

  /* FAQ: the rest of the questions open in place */
  const faqMore = $('#qaMore'), faqBtn = $('.faq-all[aria-controls="qaMore"]');
  if (faqMore && faqBtn) faqBtn.addEventListener('click', () => {
    const open = faqMore.hidden; faqMore.hidden = !open; faqBtn.setAttribute('aria-expanded', open);
    faqBtn.firstChild.textContent = open ? 'Fewer questions ' : faqBtn.dataset.more + ' ';
    if (open && !reduce) $$('.qa', faqMore).forEach((q, i) => q.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: i * 40, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
    setTimeout(() => window.ScrollTrigger && window.ScrollTrigger.refresh(), 100);
  });

  /* Quote form: checks the two required fields, then sends the lead to the lead alerts web app (email and text to Jason) */
  $$('form[data-validate]').forEach((form) => form.addEventListener('submit', async (e) => {
    e.preventDefault();
    let first = null;
    $$('[required]', form).forEach((f) => {
      const bad = f.type === 'tel' ? f.value.replace(/\D/g, '').length < 10 : !f.value.trim();
      const err = f.getAttribute('aria-describedby') && $('#' + f.getAttribute('aria-describedby')); if (err) err.textContent = bad ? f.dataset.msg : '';
      bad ? f.setAttribute('aria-invalid', 'true') : f.removeAttribute('aria-invalid');
      if (bad && !first) first = f;
    });
    if (first) { first.focus(); return; }
    const btn = $('button[type="submit"]', form), fail = $('.form-fail', form), ep = form.dataset.endpoint;
    const showDone = () => { $('.form-fields', form).hidden = true; const done = $('.form-done', form); done.hidden = false; $('h3', done).focus(); };
    const showFail = () => {
      fail.innerHTML = `That did not send. Please call or text <a href="tel:${form.dataset.tel}">${form.dataset.phone}</a> and we will take it from there.`;
      fail.hidden = false; btn.disabled = false; btn.firstChild.textContent = 'Request my site walk ';
    };
    /* the hidden spam trap was filled: a bot, so nothing is sent but it looks done */
    const trap = form.querySelector('[name="website"]'); if (trap && trap.value) return showDone();
    if (!ep) return showFail();
    const data = Object.fromEntries(new FormData(form));
    data.kind = 'form'; const t = document.title.split('|')[0].trim(); data.page = /^apex builders$/i.test(t) ? 'Home' : t;
    btn.disabled = true; btn.firstChild.textContent = 'Sending… '; fail.hidden = true;
    try {
      /* text/plain keeps this a simple request, which the Apps Script web app accepts from any site */
      const r = await fetch(ep, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data) });
      const out = await r.json().catch(() => ({}));
      if (!r.ok || out.ok === false) throw new Error(out.error || 'send');
      showDone();
    } catch (err) { showFail(); }
  }));
  /* Phone fields: shown as (480) 555-0199 while typing and when the field is left. Deleting is left alone so the
     cursor never jumps over a bracket; leaving the field tidies it up */
  const phoneFmt = (v) => {
    let d = v.replace(/\D/g, ''); if (d.length === 11 && d[0] === '1') d = d.slice(1); d = d.slice(0, 10);
    if (!d) return '';
    if (d.length < 4) return `(${d}`;
    if (d.length < 7) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
    return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
  };
  $$('input[type="tel"]').forEach((f) => {
    f.setAttribute('inputmode', 'tel');
    f.addEventListener('input', (e) => { if (!e.inputType || !e.inputType.startsWith('delete')) { const atEnd = f.selectionStart === f.value.length; f.value = phoneFmt(f.value); if (atEnd) f.setSelectionRange(f.value.length, f.value.length); } });
    f.addEventListener('blur', () => { f.value = phoneFmt(f.value); });
  });
  /* Newsletter signups (blog page and footer): one email, sent to the subscribers sheet */
  $$('form[data-newsletter]').forEach((f) => f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = $('input[type="email"]', f), note = $('.nl-note', f), btn = $('button', f);
    const email = input.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { note.textContent = 'Enter an email like you@example.com'; input.focus(); return; }
    if ($('.hp', f).value) { f.classList.add('is-done'); note.textContent = 'You are on the list.'; return; }
    btn.disabled = true; btn.textContent = 'Sending…';
    try {
      const r = await fetch(f.dataset.endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ kind: 'newsletter', email, where: f.dataset.where, page: document.title.split('|')[0].trim() }) });
      const out = await r.json().catch(() => ({}));
      if (!r.ok || out.ok === false) throw new Error('send');
      f.classList.add('is-done'); note.textContent = 'You are on the list. The next job site note comes to ' + email + '.';
    } catch (err) { btn.disabled = false; btn.textContent = 'Subscribe'; note.textContent = 'That did not go through. Try again in a minute.'; }
  }));
  const params = new URLSearchParams(location.search);
  ['utm_source', 'utm_campaign'].forEach((k) => { const v = params.get(k); $$(`form [name="${k}"]`).forEach((f) => { if (v) f.value = v; }); });

  initVideos();
  /* Footer: on phones the service area list starts folded */
  if (matchMedia('(max-width: 640px)').matches) $$('.fa-d').forEach((d) => { d.open = false; });
  /* Where we build: on phones the map pins are plain names, not links (the quote card under the regions is the way on) */
  if (matchMedia('(max-width: 640px)').matches) $$('.am-city').forEach((a) => { a.removeAttribute('href'); a.setAttribute('tabindex', '-1'); });

  /* Reviews: the drifting rows can be paused and played */
  const rvRows = $('#rvRows'), rvBtn = $('#rvToggle');
  if (rvRows && rvBtn) rvBtn.addEventListener('click', () => { const p = rvRows.classList.toggle('paused'); rvBtn.setAttribute('aria-pressed', String(p)); });

  /* Reviews on phones: one review at a time. Swipe it, or step with the arrows; the count follows the scroll */
  const rvTrack = $('#rvRows .rv-track'), rvNav = $('.rv-nav');
  if (rvTrack && rvNav) {
    const prev = $('.rv-prev', rvNav), next = $('.rv-next', rvNav), cur = $('.rv-cur', rvNav);
    const n = $$('.rv-card:not([aria-hidden])', rvTrack).length;
    const step = () => (rvTrack.firstElementChild?.offsetWidth || 1) + (parseFloat(getComputedStyle(rvTrack).columnGap) || 0);
    const at = () => Math.max(0, Math.min(n - 1, Math.round(rvTrack.scrollLeft / step())));
    const sync = () => { const i = at(); cur.textContent = String(i + 1); prev.disabled = i === 0; next.disabled = i === n - 1; };
    const go = (d) => rvTrack.scrollTo({ left: (at() + d) * step(), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    prev.addEventListener('click', () => go(-1)); next.addEventListener('click', () => go(1));
    rvTrack.addEventListener('scroll', sync, { passive: true }); sync();
  }
  initFilters();
  initViewer();
  initPanels();
}

/* Filter chips: buttons with data-filter inside [data-filters], items with data-cat inside its data-target */
function initFilters() {
  $$('[data-filters]').forEach((bar) => {
    const items = $$('[data-cat]', $(bar.dataset.filters)), chips = $$('button[data-filter]', bar), live = $('.filter-count', bar.parentElement);
    chips.forEach((c) => c.addEventListener('click', () => {
      const f = c.dataset.filter;
      chips.forEach((x) => x.setAttribute('aria-pressed', x === c));
      /* FLIP: remember where each photo sat, filter, then glide them to their new spots */
      const before = new Map(items.filter((it) => !it.hidden).map((it) => [it, it.getBoundingClientRect()]));
      let n = 0; items.forEach((it) => { const show = f === 'all' || it.dataset.cat === f; it.hidden = !show; if (show) n++; });
      if (!reduce) items.filter((it) => !it.hidden).forEach((it, k) => {
        const b = before.get(it), a = it.getBoundingClientRect();
        if (b) { const dx = b.left - a.left, dy = b.top - a.top, sx = b.width / a.width, sy = b.height / a.height;
          if (dx || dy || sx !== 1 || sy !== 1) it.animate([{ transformOrigin: '0 0', transform: `translate(${dx}px,${dy}px) scale(${sx},${sy})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 500, easing: 'cubic-bezier(.16,1,.3,1)' }); }
        else it.animate([{ opacity: 0, transform: 'translateY(24px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: k * 30, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
      });
      if (live) live.textContent = `Showing ${n} of ${items.length}`;
      window.ScrollTrigger && window.ScrollTrigger.refresh();
    }));
  });
}

/* Panels: each project and the full gallery open as a sheet over the page, so the site stays one page.
   Every panel has its own #hash: Back closes it, a shared link opens it, Next project swaps in place */
function initPanels() {
  const panels = $$('dialog.panel'); if (!panels.length) return;
  const byId = (id) => panels.find((p) => p.id === id);
  let current = null, base = '';
  const lock = (on) => { document.documentElement.classList.toggle('panel-open', on); if (window.__lenis) { if (on) window.__lenis.stop(); else window.__lenis.start(); } };
  const show = (dlg) => {
    if (current === dlg) return;
    if (current) current.close();
    current = dlg; dlg.showModal(); dlg.scrollTop = 0; lock(true);
    const c = $('.panel-close', dlg); if (c) c.focus({ preventScroll: true });
  };
  const hide = (instant) => {
    const dlg = current; if (!dlg) return;
    current = null;
    const done = () => { dlg.classList.remove('closing'); dlg.close(); lock(false); };
    if (instant || reduce) done(); else { dlg.classList.add('closing'); setTimeout(done, 430); }
  };
  const clearHash = () => history.replaceState(null, '', base || location.pathname + location.search);
  const go = (id) => {
    const dlg = byId(id); if (!dlg) return;
    if (current) history.replaceState({ panel: id }, '', '#' + id);
    else { base = location.hash && !byId(location.hash.slice(1)) ? location.hash : ''; history.pushState({ panel: id }, '', '#' + id); }
    show(dlg);
  };
  const leave = () => { if (history.state && history.state.panel) history.back(); else { hide(); clearHash(); } };
  const openPhoto = (slot) => setTimeout(() => {
    const ph = $(`#gallery-all .ph[data-slot="${slot}"]`), b = ph && $('.gal-open', ph.closest('.gal-item'));
    if (b) b.click();
  }, reduce ? 0 : 280);
  /* capture phase, so a section link inside a panel closes the panel before it glides */
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button || document.body.classList.contains('editing')) return;
    const id = a.getAttribute('href').slice(1);
    if (byId(id)) {
      e.preventDefault(); e.stopPropagation();
      if (document.body.classList.contains('menu-open')) $('#menuBtn').click();
      go(id);
      /* a room tile opens the gallery on that room; any other link opens it on everything */
      const f = $(`#${id} [data-filter="${a.dataset.cat || 'all'}"]`);
      if (f && f.getAttribute('aria-pressed') !== 'true') f.click();
      if (a.dataset.photo) openPhoto(a.dataset.photo);
      return;
    }
    if (current && a.closest('dialog.panel')) { hide(true); clearHash(); }
  }, true);
  panels.forEach((p) => {
    $$('[data-close]', p).forEach((b) => b.addEventListener('click', leave));
    p.addEventListener('cancel', (e) => { e.preventDefault(); leave(); });
  });
  addEventListener('popstate', () => { const dlg = byId(location.hash.slice(1)); if (dlg) show(dlg); else hide(); });
  const first = byId(location.hash.slice(1));
  if (first) show(first);
}

/* Gallery viewer: native dialog, arrows and Escape, only for frames that hold a photo */
function initViewer() {
  const dlg = $('#viewer'); if (!dlg) return;
  const img = $('img', dlg), cap = $('.viewer-cap', dlg);
  let list = [], i = 0, from = null;
  const show = (dir = 0) => { const it = list[i]; img.src = $('.ph-asset', it).getAttribute('src');
    if (dir && !reduce) (img.decode ? img.decode() : Promise.resolve()).catch(() => {}).then(() => img.animate([{ opacity: 0, transform: `translateX(${dir * 28}px)` }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.16,1,.3,1)' })); img.alt = it.dataset.label || ''; cap.textContent = `${it.dataset.label} · ${i + 1} of ${list.length}`; };
  $$('.gal-open').forEach((b) => b.addEventListener('click', () => {
    if (document.body.classList.contains('editing')) return;
    list = $$('.gal-item:not([hidden])').filter((x) => $('.ph-asset', x)); const it = b.closest('.gal-item');
    if (!$('.ph-asset', it)) return;
    i = list.indexOf(it); from = b; show(); dlg.showModal();
  }));
  $('.v-prev', dlg).addEventListener('click', () => { i = (i - 1 + list.length) % list.length; show(-1); });
  $('.v-next', dlg).addEventListener('click', () => { i = (i + 1) % list.length; show(1); });
  /* close with a short fade instead of vanishing */
  let closing = false;
  const shut = () => { if (closing) return; if (reduce) return dlg.close(); closing = true;
    dlg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: 'ease-out', fill: 'forwards' }).finished.then((a) => { dlg.close(); dlg.getAnimations().forEach((x) => x.cancel()); closing = false; }); };
  $('.v-close', dlg).addEventListener('click', shut);
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); shut(); });
  dlg.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') $('.v-next', dlg).click(); if (e.key === 'ArrowLeft') $('.v-prev', dlg).click(); });
  dlg.addEventListener('close', () => from && from.focus());
}

/* Video: loops muted (autoplay only without reduced motion). A sound button appears only when the clip has an audio track */
const hasAudio = (v) => v.mozHasAudio || v.webkitAudioDecodedByteCount > 0 || (v.audioTracks && v.audioTracks.length > 0);
const SPK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/>';
export function initVideos(root = document) {
  $$('.ph video.ph-asset', root).forEach((v) => {
    const slot = v.closest('.ph'); if ($('.vid-toggle', slot)) return;
    v.muted = true;
    const t = document.createElement('button'); t.type = 'button'; t.className = 'vid-toggle'; t.hidden = true;
    const sync = () => {
      t.setAttribute('aria-pressed', String(!v.muted));
      t.innerHTML = SPK + (v.muted
        ? '<path d="m15.5 9.5 5 5m0-5-5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>Sound off'
        : '<path d="M15.5 9a4.5 4.5 0 0 1 0 6m2.5-8.5a8 8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>Sound on');
    };
    t.addEventListener('click', (e) => { e.stopPropagation(); v.muted = !v.muted; if (!v.muted && v.paused) v.play().catch(() => {}); sync(); });
    v.addEventListener('volumechange', sync);
    let found = false;
    const check = () => { if (!found && hasAudio(v)) { found = true; t.hidden = false; } };
    v.addEventListener('loadeddata', check); v.addEventListener('timeupdate', check);
    slot.appendChild(t); sync();
    if (!reduce) { v.autoplay = true; v.play().catch(() => {}); }
  });
}

