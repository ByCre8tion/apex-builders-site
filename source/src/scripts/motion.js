/* Scroll motion. Desktop gets the full set, phones and touch screens a lighter one, reduced motion gets none. */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { reduce } from './interactions.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export function initMotion() {
  if (reduce) { document.documentElement.classList.remove('motion'); return; }

  gsap.registerPlugin(ScrollTrigger);
  window.ScrollTrigger = ScrollTrigger;
  ScrollTrigger.config({ ignoreMobileResize: true });
  const touch = matchMedia('(pointer: coarse)').matches;
  const small = touch || matchMedia('(max-width: 900px)').matches;

  if (!touch) {
    /* one glide for every in page jump: longer trips take a little longer, soft start and soft landing */
    const glide = (el) => { const d = Math.abs(el.getBoundingClientRect().top); return { duration: Math.min(1.6, Math.max(0.8, 0.6 + d / 4000)), easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2) }; };
    window.__glide = glide;
    /* a touch more glide than before, still quick to settle */
    const lenis = new Lenis({ lerp: 0.12, smoothWheel: true });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const id = a.getAttribute('href'); const el = id.length > 1 ? document.querySelector(id) : document.body;
      if (!el || document.body.classList.contains('editing')) return;
      e.preventDefault(); lenis.scrollTo(el, { offset: id === '#top' || id === '#main' ? 0 : -88, ...glide(el) });
      if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
      el.focus({ preventScroll: true });
    }));
  }

  /* The nav stays put the whole way down the page */

  /* Hero intro */
  if ($('#heroFrame')) gsap.timeline({ defaults: { ease: 'expo.out' } })
    /* full bleed from the first frame: the photo rises out of the dark and settles, the words follow */
    .fromTo('#heroFrame .ph-media', { opacity: 0, scale: 1.1 }, { opacity: 1, scale: 1, duration: 1.6, ease: 'power2.out' })
    /* then the words, one after another from the top: logo, caption, credentials, buttons */
    .fromTo('.hero [data-intro]', { y: 26, opacity: 0, filter: 'blur(8px)' }, { y: 0, opacity: 1, filter: 'blur(0px)', duration: 1.1, stagger: 0.22, clearProps: 'filter' }, 0.35)
    .fromTo('.hero-logo img', { scale: 0.86, rotate: -8 }, { scale: 1, rotate: 0, duration: 1.4 }, 0.35);

  /* the hero copy stays solid as you scroll away from it: no fade */

  /* Scroll progress: a hairline of orange across the top that fills as you read */
  const bar = document.createElement('div'); bar.className = 'scroll-progress'; bar.setAttribute('aria-hidden', 'true'); document.body.appendChild(bar);
  gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

  /* Section heads: the label slides in, the title rises out of a mask, the rest follows */
  $$('.head[data-reveal], .head-row[data-reveal]').forEach((h) => {
    h.removeAttribute('data-reveal');
    const lab = $('.label', h), ttl = $('h2, h3.part-h', h), others = [];
    const walk = (el) => [...el.children].forEach((c) => { if (c === lab || c === ttl) return; if ((lab && c.contains(lab)) || (ttl && c.contains(ttl))) walk(c); else others.push(c); });
    walk(h);
    const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } });
    if (lab) tl.fromTo(lab, { x: -16, opacity: 0 }, { x: 0, opacity: 1, duration: 0.7 }, 0);
    if (ttl) tl.fromTo(ttl, { yPercent: 40, opacity: 0, clipPath: 'inset(0 0 100% 0)' }, { yPercent: 0, opacity: 1, clipPath: 'inset(0 0 -20% 0)', duration: 0.9, clearProps: 'clipPath' }, 0.05);
    if (others.length) tl.fromTo(others, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.06 }, 0.15);
    ScrollTrigger.create({ trigger: h, start: 'top 92%', once: true, onEnter: () => tl.play() });
  });

  /* Photos open from a mask and settle as they arrive */
  const phs = $$('.ph.has-media').filter((p) => !p.closest('.hero, [data-reveal], .cg, .sig, .hgal-item, .strip, .panel') && !p.classList.contains('sig-ph'));
  /* The frame never moves or crops. The photo inside waits until it has actually loaded, then fades in and settles. */
  const ready = (a) => a.tagName === 'VIDEO'
    ? (a.readyState >= 2 ? Promise.resolve() : new Promise((r) => a.addEventListener('loadeddata', r, { once: true })))
    : (a.complete && a.naturalWidth ? (a.decode ? a.decode().catch(() => {}) : Promise.resolve()) : new Promise((r) => { a.addEventListener('load', r, { once: true }); a.addEventListener('error', r, { once: true }); }));
  phs.forEach((p) => { const a = $('.ph-asset', p); if (a) { a.loading = 'eager'; gsap.set(a, { opacity: 0, scale: 1.06 }); } });
  ScrollTrigger.batch(phs, { start: 'top 95%', once: true, onEnter: (els) => els.forEach((p, i) => {
    const a = $('.ph-asset', p); if (!a) return;
    ready(a).then(() => gsap.to(a, { opacity: 1, scale: 1, duration: 0.9, ease: 'power3.out', delay: i * 0.05, clearProps: 'opacity,transform' }));
  }) });
  document.documentElement.classList.add('ph-ready');

  /* What we build: the four service cards are dealt in one after another. Each rises from below with a slight tilt
     that straightens as it lands, its photo settling inside, then its words come up */
  const strips = $$('#strips .strip');
  if (strips.length) {
    /* phones: the services are a short list, so each row slides in from the right one after another instead */
    const row = matchMedia('(max-width: 640px)').matches;
    strips.forEach((st) => {
      /* phones: the cards stack on scroll (below), so only their photo and words animate in */
      if (!row) gsap.set(st, { yPercent: 18, rotate: 3.5, scale: 0.94, autoAlpha: 0, transformOrigin: '50% 100%' });
      gsap.set($('.ph-media', st), { scale: 1.25 });
      gsap.set($$('.strip-body > *', st), { y: 20, autoAlpha: 0 });
    });
    $('#strips').classList.add('dealt'); /* inline styles hold them hidden from here */
    ScrollTrigger.create({ trigger: '#strips', start: 'top 80%', once: true, onEnter: () => strips.forEach((st, i) => {
      const d = row ? 0 : i * 0.14;
      /* phones: each later card brings its photo and words in when it arrives, not all at once */
      if (row && i) return ScrollTrigger.create({ trigger: st, start: 'top 85%', once: true, onEnter: () => {
        gsap.to($('.ph-media', st), { scale: 1, duration: 1.8, ease: 'expo.out', clearProps: 'transform' });
        gsap.to($$('.strip-body > *', st), { y: 0, autoAlpha: 1, duration: 0.8, ease: 'expo.out', stagger: 0.06, delay: 0.25, clearProps: 'transform,opacity,visibility' });
      } });
      if (!row) gsap.to(st, { yPercent: 0, rotate: 0, scale: 1, autoAlpha: 1, duration: 1.15, ease: 'expo.out', delay: d, clearProps: 'transform,opacity,visibility' });
      gsap.to($('.ph-media', st), { scale: 1, duration: 1.8, ease: 'expo.out', delay: d, clearProps: 'transform' });
      gsap.to($$('.strip-body > *', st), { y: 0, autoAlpha: 1, duration: 0.8, ease: 'expo.out', stagger: 0.06, delay: d + 0.4, clearProps: 'transform,opacity,visibility' });
    }) });
  }

  /* phones: the service cards stack like the project cards. Each one sticks under the nav, and as the next slides
     over it, it steps back a little and into shade */
  if (strips.length && matchMedia('(max-width: 640px)').matches) {
    strips.forEach((st, i) => {
      const next = strips[i + 1]; if (!next) return;
      const top = parseFloat(getComputedStyle(next).top) || 84;
      gsap.fromTo(st, { scale: 1, '--dim': 0 }, { scale: 0.94, '--dim': 0.55, ease: 'none', transformOrigin: '50% 0%', scrollTrigger: { trigger: next, start: 'top 90%', end: 'top ' + top + 'px', scrub: true } });
    });
  }

  /* Room by room: the tiles open upward one after another in mosaic order. Each photo starts large and settles
     as its frame opens, then the caption rises in. The scale runs on .ph-media so it never fights the hover transition */
  const tiles = $$('.hgal-item');
  if (tiles.length) {
    tiles.forEach((t) => {
      const a = $('.ph-asset', t); if (a) a.loading = 'eager';
      gsap.set($('.ph-media', t), { scale: 1.32, yPercent: 6 });
      gsap.set($$('.hgal-cap > *', t), { y: 14, autoAlpha: 0 });
    });
    ScrollTrigger.create({ trigger: '.hgal-grid', start: 'top 78%', once: true, onEnter: () => tiles.forEach((t, i) => {
      const a = $('.ph-asset', t), d = i * 0.11;
      (a ? ready(a) : Promise.resolve()).then(() => {
        gsap.fromTo(t, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.25, ease: 'expo.inOut', delay: d, onComplete: () => { t.classList.add('open'); gsap.set(t, { clearProps: 'clipPath' }); } });
        gsap.to($('.ph-media', t), { scale: 1, yPercent: 0, duration: 1.9, ease: 'expo.out', delay: d + 0.2, clearProps: 'transform' });
        gsap.to($$('.hgal-cap > *', t), { y: 0, autoAlpha: 1, duration: 0.9, ease: 'expo.out', stagger: 0.07, delay: d + 0.75, clearProps: 'transform,opacity,visibility' });
      });
    }) });
  }

  /* Where we build: the routes draw out from the office once the map is in view (the drawing itself is CSS) */
  if ($('#areasMap')) ScrollTrigger.create({ trigger: '#areasMap', start: 'top 80%', once: true, onEnter: () => $('#areasMap').classList.add('drawn') });

  /* Reveals */
  ScrollTrigger.batch('[data-reveal]', { start: 'top 92%', once: true, onEnter: (els) => gsap.fromTo(els, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: 'expo.out', stagger: 0.06, overwrite: true }) });
  document.documentElement.classList.add('motion-ready');

  if (!small) {
    /* Photos drift a little slower than the page */
    $$('[data-parallax]').forEach((f) => { const m = $('.ph-media', f); if (m) gsap.fromTo(m, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } }); });
    if ($('#heroFrame')) gsap.to('#heroFrame .ph-media', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

    /* House drawings drift with the page */
    $$('.bg-draw').forEach((d) => {
      const sec = d.parentElement;
      gsap.fromTo(d, { yPercent: -6 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    /* The belief statement fills in word by word as it scrolls through the screen */
    const st = $('#statement');
    if (st) {
      let tw;
      const split = (html) => {
        st.dataset.src = html;
        const tmp = document.createElement('div'); tmp.innerHTML = html;
        st.innerHTML = tmp.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(' ');
        if (tw) tw.scrollTrigger.kill(), tw.kill();
        tw = gsap.fromTo($$('.w', st), { opacity: 0.16 }, { opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger: { trigger: st, start: 'top 82%', end: 'bottom 45%', scrub: true } });
      };
      split(st.innerHTML); window.__resplitStatement = split;
    }
  }

  /* House drawings wipe in from the left as you scroll, on every screen. Phones get the wipe without the drift */
  $$('.bg-draw').forEach((d) => {
    const img = $('img', d), sec = d.parentElement;
    gsap.fromTo(img, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', ease: 'none', scrollTrigger: { trigger: sec, start: small ? 'top 90%' : 'top 85%', end: small ? 'top 10%' : 'top 15%', scrub: true } });
  });

  /* Project cards tuck under the next one and step back into shade, wherever the cards stack (wider than 900px, touch or not).
     Only a transform and an overlay's opacity change, so it stays smooth on every device */
  /* phones and tablets too: the stuck card scales back a little less there, so the photo stays readable */
  {
    const cards = $$('#stack .card');
    cards.forEach((c, i) => {
      const next = cards[i + 1]; if (!next) return;
      const top = parseFloat(getComputedStyle(next).top) || 96;
      gsap.fromTo($('.card-inner', c), { scale: 1, '--dim': 0 }, { scale: small ? 0.95 : 0.93, '--dim': 0.5, ease: 'none', scrollTrigger: { trigger: next, start: 'top 90%', end: `top ${top}px`, scrub: true } });
    });
  }

  /* 2016 counter */
  $$('[data-count]').forEach((el) => {
    const to = +el.dataset.count, from = +el.dataset.from || 0, o = { v: from };
    el.textContent = from;
    ScrollTrigger.create({ trigger: el, start: 'top 85%', once: true, onEnter: () => gsap.to(o, { v: to, duration: 1.2, ease: 'expo.out', onUpdate: () => (el.textContent = Math.round(o.v)) }) });
  });

  /* The house builds as you scroll: the drawing turns into framing, then into the finished house */
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const houseGrow = (house, scene, onStage) => (p) => {
    const f = clamp01((p - 0.02) / 0.42), b = clamp01((p - 0.54) / 0.42);
    house.style.setProperty('--f', f.toFixed(3));
    house.style.setProperty('--b', b.toFixed(3));
    const st = b > 0.5 ? '2' : f > 0.5 ? '1' : '0';
    if (scene.dataset.stage !== st) { const from = scene.dataset.stage; scene.dataset.stage = st; if (onStage) onStage(+st, +from); }
    if (onStage) onStage.fill?.(f, b);
  };
  /* Why Apex (home page): it builds while the house passes through the screen. Under it, the stage it is on is explained:
     the old text lifts away and blurs out, the new one settles in line by line, and the bars fill with the scroll */
  const whyBuild = $('#whyBuild');
  if (whyBuild) {
    const items = $$('.wb-stages li', whyBuild);
    const parts = (li) => [$('.wb-n', li), $('h4', li), $('p', li)];
    gsap.set(items.slice(1), { autoAlpha: 0 });
    const swap = (to, from) => {
      const out = items[from], inn = items[to], down = to > from;
      gsap.killTweensOf([...items, ...items.flatMap(parts)]);
      items.forEach((li) => { if (li !== out && li !== inn) gsap.set(li, { autoAlpha: 0 }); });
      /* blur is costly on phones and made the swap stutter there, so phones get a plain fade and lift */
      const blurOut = small ? {} : { filter: 'blur(6px)' }, blurIn = small ? {} : { filter: 'blur(8px)' }, sharp = small ? {} : { filter: 'blur(0px)' };
      if (out) gsap.to(parts(out), { y: down ? -14 : 14, autoAlpha: 0, ...blurOut, duration: 0.4, ease: 'power2.in', stagger: 0.03, onComplete: () => gsap.set(out, { autoAlpha: 0 }) });
      gsap.set(inn, { autoAlpha: 1 });
      gsap.fromTo(parts(inn), { y: down ? 18 : -18, autoAlpha: 0, ...blurIn }, { y: 0, autoAlpha: 1, ...sharp, duration: small ? 0.7 : 0.9, ease: 'expo.out', stagger: 0.07, delay: 0.18, clearProps: 'filter' });
    };
    swap.fill = (f, b) => {
      whyBuild.style.setProperty('--k1', clamp01(f / 0.5).toFixed(3));
      whyBuild.style.setProperty('--k2', (clamp01((f - 0.5) / 0.5) * 0.5 + clamp01(b / 0.5) * 0.5).toFixed(3));
      whyBuild.style.setProperty('--k3', clamp01((b - 0.5) / 0.5).toFixed(3));
    };
    const g = houseGrow($('#whyHouse'), whyBuild, swap);
    /* phones: the whole build plays inside about half a screen of scrolling, starting as the card comes up
       and finished while it is still in full view */
    const phone = matchMedia('(max-width: 640px)').matches;
    ScrollTrigger.create({ trigger: whyBuild, start: phone ? 'top 80%' : 'top 85%', end: phone ? 'top 25%' : 'bottom 60%', scrub: phone ? 0.3 : 0.6, onUpdate: (self) => g(self.progress) });
  }

  addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  setTimeout(() => ScrollTrigger.refresh(), 300);
}
