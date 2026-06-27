/* ─────────────────────────────────────────────────
   BHAIRAVI NIRMAL KUMAR — "Warm Playground"
   GSAP + ScrollTrigger + Lenis
───────────────────────────────────────────────── */
gsap.registerPlugin(ScrollTrigger);

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
let lenis;

/* ═══════════════ SMOOTH SCROLL ═══════════════ */
function initLenis() {
  lenis = new Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* ═══════════════ CUSTOM CURSOR ═══════════════ */
function initCursor() {
  if (isTouch) return;
  const dot = document.getElementById('cursor');
  const ring = document.getElementById('cursor-ring');
  let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
  window.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
  gsap.ticker.add(() => {
    gsap.set(dot, { x: mx, y: my });
    rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
    gsap.set(ring, { x: rx, y: ry });
  });
  const bind = el => {
    el.addEventListener('mouseenter', () => ring.classList.add('is-hover'));
    el.addEventListener('mouseleave', () => ring.classList.remove('is-hover'));
  };
  document.querySelectorAll('[data-cursor="hover"]').forEach(bind);
}

/* ═══════════════ MAGNETIC ═══════════════ */
function initMagnetic() {
  if (isTouch) return;
  document.querySelectorAll('[data-magnetic]').forEach(el => {
    el.addEventListener('mousemove', e => {
      const r = el.getBoundingClientRect();
      gsap.to(el, { x: (e.clientX - (r.left + r.width / 2)) * 0.4, y: (e.clientY - (r.top + r.height / 2)) * 0.4, duration: .5, ease: 'power3.out' });
    });
    el.addEventListener('mouseleave', () => gsap.to(el, { x: 0, y: 0, duration: .7, ease: 'elastic.out(1,0.4)' }));
  });
}

/* ═══════════════ 3D TILT + DEPTH ═══════════════ */
function initTilt() {
  if (isTouch) return;
  document.querySelectorAll('[data-tilt]').forEach(scene => {
    const depths = scene.querySelectorAll('[data-depth]');
    let active = false;
    scene.addEventListener('mouseenter', () => active = true);
    scene.addEventListener('mousemove', e => {
      if (!active) return;
      const r = scene.getBoundingClientRect();
      const px = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      const py = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      gsap.to(scene, { rotateY: px * 5, rotateX: -py * 5, duration: .6, ease: 'power2.out', transformPerspective: 1000 });
      depths.forEach(d => { const dp = parseFloat(d.dataset.depth); gsap.to(d, { x: px * dp * 9, y: py * dp * 9, duration: .6, ease: 'power2.out' }); });
    });
    scene.addEventListener('mouseleave', () => {
      active = false;
      gsap.to(scene, { rotateY: 0, rotateX: 0, duration: 1, ease: 'elastic.out(1,0.5)' });
      depths.forEach(d => gsap.to(d, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1,0.5)' }));
    });
  });
}

/* ═══════════════ PRELOADER ═══════════════ */
function initPreloader() {
  const el = document.getElementById('preloader');
  const stats = el.querySelectorAll('.preloader-stat');
  const fill = document.getElementById('pl-fill');
  const pct = document.getElementById('pl-pct');

  const finish = () => {
    if (!document.body.classList.contains('is-loading')) return;
    document.body.classList.remove('is-loading');
    gsap.set(el, { display: 'none' });
    initHeroReveal();
  };
  const safety = setTimeout(finish, 6000);

  const counter = { v: 0 };
  const tl = gsap.timeline({ onComplete: () => { clearTimeout(safety); finish(); } });
  tl.to(counter, { v: 100, duration: 2.4, ease: 'power1.inOut', onUpdate: () => { const p = Math.round(counter.v); fill.style.width = p + '%'; pct.textContent = p + '%'; } }, 0);
  stats.forEach((stat, i) => {
    const last = i === stats.length - 1, base = i * 0.78;
    tl.to(stat, { opacity: 1, y: 0, duration: .5, ease: 'power2.out' }, base);
    if (!last) tl.to(stat, { opacity: 0, y: -42, duration: .36, ease: 'power2.in' }, base + 0.65);
  });
  tl.to(el, { yPercent: -110, duration: .9, ease: 'power3.inOut' }, '>+0.3');
}

/* ═══════════════ HERO REVEAL ═══════════════ */
let heroRevealed = false;
function initHeroReveal() {
  if (heroRevealed) return; heroRevealed = true;
  const chars = [...document.querySelectorAll('#hero .name-row .c')];
  const reveals = document.querySelectorAll('#hero [data-reveal]');
  const logo = document.querySelector('.logo');
  const btn = document.getElementById('menu-btn');

  gsap.set(chars, { yPercent: 115, y: 0, filter: 'blur(12px)' });

  gsap.timeline()
    .to(chars, { yPercent: 0, filter: 'blur(0px)', duration: 1.15, ease: 'power3.out', stagger: .035 }, 0)
    .from(reveals, { y: 22, opacity: 0, duration: .85, ease: 'power2.out', stagger: .09 }, 0.5)
    .to(logo, { y: 0, duration: .7, ease: 'power2.out' }, 0.3)
    .to(btn, { y: 0, duration: .7, ease: 'power2.out' }, 0.45);

  if (reduceMotion) return;

  /* scroll exit — an elegant hand-off: the hero eases down + away as About arrives */
  gsap.to('.hero-inner', { scale: .94, opacity: 0, filter: 'blur(4px)', yPercent: -6, ease: 'none',
    scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: 0.6 } });
  gsap.to('.hero-name', { '--wght': 520, ease: 'none',
    scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: 0.5 } });

  /* cursor-reactive variable weight — Fraunces' weight axis swells near the pointer */
  if (isTouch) return;
  const name = document.querySelector('.hero-name');
  let raf = null;
  const onMove = e => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = null;
      chars.forEach(c => {
        const r = c.getBoundingClientRect();
        if (!r.width) return;
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        const d = Math.hypot(dx, dy);
        const w = Math.round(360 + 240 * Math.max(0, 1 - d / 320)); // 360 → 600 within 320px
        c.style.fontWeight = w;
      });
    });
  };
  const reset = () => chars.forEach(c => { c.style.fontWeight = ''; });
  name.addEventListener('mousemove', onMove);
  name.addEventListener('mouseleave', reset);
}

/* ═══════════════ MENU ═══════════════ */
function initMenu() {
  const btn = document.getElementById('menu-btn');
  const lbl = btn.querySelector('.menu-btn-label');
  const ov = document.getElementById('menu-overlay');
  const links = [...ov.querySelectorAll('.menu-link')];
  const spans = ov.querySelectorAll('.menu-link span');
  const foot = ov.querySelectorAll('.menu-foot .mf-block, .menu-head');
  const previews = [...ov.querySelectorAll('.mp-img')];
  let open = false;

  // GSAP must own the panel's vertical offset (CSS translateY(-101%) would otherwise
  // be parsed as px and animating yPercent becomes a no-op → menu never opens).
  gsap.set(ov, { yPercent: -101, y: 0 });
  gsap.set(spans, { y: '110%' });

  links.forEach(link => {
    link.addEventListener('mouseenter', () => {
      const id = link.dataset.img;
      previews.forEach(p => p.classList.toggle('active', p.dataset.img === id));
      links.forEach(l => l.classList.toggle('dim', l !== link));
    });
  });
  ov.querySelector('.menu-nav').addEventListener('mouseleave', () => links.forEach(l => l.classList.remove('dim')));

  const openMenu = () => {
    open = true; btn.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); ov.setAttribute('aria-hidden', 'false');
    if (lbl) lbl.textContent = lbl.dataset.close;
    lenis?.stop();
    gsap.timeline()
      .to(ov, { yPercent: 0, duration: .8, ease: 'power3.inOut' })
      .to(spans, { y: 0, duration: .7, ease: 'power3.out', stagger: .07 }, '-=0.4')
      .from(foot, { y: 20, opacity: 0, duration: .5, stagger: .06 }, '-=0.5');
  };
  const closeMenu = () => {
    open = false; btn.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); ov.setAttribute('aria-hidden', 'true');
    if (lbl) lbl.textContent = lbl.dataset.open;
    gsap.timeline({ onComplete: () => lenis?.start() })
      .to(spans, { y: '110%', duration: .3, ease: 'power2.in', stagger: .04 })
      .to(ov, { yPercent: -101, duration: .65, ease: 'power3.inOut' }, '-=0.12');
  };

  btn.addEventListener('click', () => open ? closeMenu() : openMenu());
  links.forEach(l => l.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && open) closeMenu(); });
}

/* ═══════════════ REVEALS ═══════════════ */
function initReveals() {
  document.querySelectorAll('.reveal-lines').forEach(h => {
    gsap.to(h.querySelectorAll('.line > span'), { y: 0, duration: 1.05, ease: 'power3.out', stagger: .1, scrollTrigger: { trigger: h, start: 'top 84%' } });
  });
  document.querySelectorAll('[data-reveal]').forEach(el => {
    if (el.closest('#hero')) return;
    gsap.from(el, { y: 34, opacity: 0, duration: .9, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });
}

/* ═══════════════ WORD-BY-WORD QUOTE ═══════════════ */
function initWordReveal() {
  document.querySelectorAll('.reveal-words').forEach(block => {
    const walk = node => {
      [...node.childNodes].forEach(child => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(part => {
            if (part.trim()) { const s = document.createElement('span'); s.className = 'word'; s.textContent = part; frag.appendChild(s); }
            else frag.appendChild(document.createTextNode(part));
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1) walk(child);
      });
    };
    walk(block);
    gsap.to(block.querySelectorAll('.word'), { opacity: 1, ease: 'none', stagger: .12, scrollTrigger: { trigger: block, start: 'top 78%', end: 'bottom 58%', scrub: 1 } });
  });
}

/* ═══════════════ COUNTERS ═══════════════ */
function initCounters() {
  document.querySelectorAll('.metric-num[data-count]').forEach(el => {
    const target = +el.dataset.count, suffix = el.textContent.replace(/[0-9]/g, ''), obj = { v: 0 };
    ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: () => gsap.to(obj, { v: target, duration: 1.6, ease: 'power2.out', onUpdate: () => { el.textContent = Math.round(obj.v) + suffix; } }) });
  });
}

/* ═══════════════ SHOWCASE — STACKED-CARD DECK ═══════════════ */
const PROGRAMS = [
  { word: 'Community',     index: '01 / 06', title: 'CognOrators <em>Club</em>',          desc: 'Built from nothing into the heartbeat of communication culture at Cognizant India — a grassroots community empowering 25,000+ people in public speaking and the quiet confidence that changes careers.', tags: ['Community', 'Communication', 'Founder'] },
  { word: 'Dreamforce',    index: '02 / 06', title: 'Dreamforce <em>Enablement</em>',     desc: 'Three consecutive years of multimodal learning journeys aligning 4,000+ sales leaders for the world\'s largest AI conference — the strategy, coaching and tooling to lead their teams to peak performance.', tags: ['Salesforce', 'Global scale', 'AI readiness'] },
  { word: 'Top 50',        index: '03 / 06', title: 'The <em>Top 50</em> Programme',       desc: 'A six-month, cross-collaborative initiative orchestrating the highest-performing leaders across Europe — a bespoke, intensive experience for people already at the top who were determined to go further.', tags: ['High performance', 'Europe', 'Cross-functional'] },
  { word: 'Certified',     index: '04 / 06', title: 'High-Performance <em>Cert</em>',      desc: 'Pioneered a manager certification that fuses coaching philosophy, performance metrics and enablement tooling into one coherent framework — so leaders stop managing activity and start driving excellence.', tags: ['Certification', 'Coaching', 'Metrics'] },
  { word: 'Propel',        index: '05 / 06', title: '<em>Propel</em> Women\'s Leadership',  desc: 'Designed and launched Cognizant\'s first women\'s leadership development programme — a deliberate signal that great leadership development must reflect the full range of human potential.', tags: ['Inclusion', 'Leadership', 'Pioneering'] },
  { word: 'AI Insider',    index: '06 / 06', title: 'AI Insider <em>Podcast</em>',         desc: 'Created to give UKI sales teams the language, context and confidence to have intimate customer conversations about AI — short, high-impact episodes that meet busy sellers exactly where they are.', tags: ['AI', 'Podcast', 'Salesforce'] },
];

function initShowcase() {
  const stage = document.getElementById('deck-stage');
  const deck = document.getElementById('deck');
  if (!stage || !deck) return;
  const cards = gsap.utils.toArray('.deck-card');
  const n = cards.length;
  const dots = document.querySelectorAll('.deck-dots .sdot');
  const elWord = document.getElementById('deck-word');
  const elIndex = document.getElementById('deck-index');
  const elTitle = document.getElementById('deck-title');
  const elDesc = document.getElementById('deck-desc');
  const elTags = document.getElementById('deck-tags');

  // relative-position transforms — a 3-card carousel:
  // current centred, NEXT peeking right, PREVIOUS peeking left, rest hidden behind.
  const POSE = rel => {
    if (rel === 0)     return { x: 0,   y: 0,  rotation: -3, scale: 1,   opacity: 1, zIndex: n + 2 };
    if (rel === 1)     return { x: 72,  y: 12, rotation: 8,  scale: .9,  opacity: 1, zIndex: n + 1 }; // next → right
    if (rel === n - 1) return { x: -72, y: 12, rotation: -8, scale: .9,  opacity: 1, zIndex: n + 1 }; // prev → left
    return { x: 0, y: 18, rotation: 0, scale: .82, opacity: 0, zIndex: 1 }; // hidden behind
  };

  let active = -1;
  const apply = (idx, animate = true) => {
    if (idx === active) return;
    active = idx;
    cards.forEach(card => {
      const i = +card.dataset.i;
      const rel = (i - idx + n) % n;
      const pose = POSE(rel);
      if (animate) gsap.to(card, { ...pose, duration: .7, ease: 'back.out(1.3)' });
      else gsap.set(card, pose);
    });
    const p = PROGRAMS[idx];
    if (elWord) elWord.textContent = p.word;
    if (elIndex) { const [cur, , total] = p.index.split(' '); elIndex.innerHTML = `<b>${cur}</b> <i>/ ${total}</i>`; }
    if (elTitle) elTitle.innerHTML = p.title;
    if (elDesc) elDesc.textContent = p.desc;
    if (elTags) elTags.innerHTML = p.tags.map(t => `<li>${t}</li>`).join('');
    dots.forEach((d, i) => d.classList.toggle('active', i === idx));
  };
  apply(0, false);

  // pin the stage; map scroll progress → card index.
  // No anticipatePin + no transform on the pinned content → no "knock" into place under Lenis.
  const st = ScrollTrigger.create({
    trigger: stage, start: 'top top', end: () => `+=${n * window.innerHeight * 0.62}`,
    pin: true, pinSpacing: true, invalidateOnRefresh: true,
    onUpdate: self => { const idx = Math.round(self.progress * (n - 1)); apply(idx); },
  });

  const goto = i => {
    const clamped = Math.max(0, Math.min(n - 1, i));
    const target = st.start + (clamped / (n - 1)) * (st.end - st.start) + 1;
    lenis ? lenis.scrollTo(target, { duration: 1 }) : window.scrollTo(0, target);
  };
  document.getElementById('deck-prev')?.addEventListener('click', () => goto(active - 1));
  document.getElementById('deck-next')?.addEventListener('click', () => goto(active + 1));
  dots.forEach((d, i) => d.addEventListener('click', () => goto(i)));
  deck.addEventListener('click', () => goto(active + 1));
}

/* ═══════════════ TICKER ═══════════════ */
function initTicker() {
  const track = document.getElementById('ticker-track');
  if (!track || reduceMotion) return;
  requestAnimationFrame(() => {
    const half = track.scrollWidth / 2;
    const loop = gsap.to(track, { x: -half, duration: 32, ease: 'none', repeat: -1 });
    ScrollTrigger.create({ onUpdate: self => {
      const v = Math.min(Math.abs(self.getVelocity()) / 1000, 4);
      gsap.to(loop, { timeScale: 1 + v, duration: .4, overwrite: true });
      gsap.to(loop, { timeScale: 1, duration: 1.2, delay: .4, overwrite: false });
    } });
  });
}

/* ═══════════════ CONTACT REVEAL ═══════════════ */
function initContact() {
  gsap.set('#contact .name-row .c', { y: '115%' });
  gsap.to('#contact .name-row .c', { y: 0, duration: 1, ease: 'power3.out', stagger: .03, scrollTrigger: { trigger: '#contact', start: 'top 68%' } });
}

/* ═══════════════ INIT ═══════════════ */
function boot() {
  initLenis();
  initCursor();
  initMagnetic();
  initTilt();
  initMenu();
  initPreloader();
  initReveals();
  initWordReveal();
  initCounters();
  initShowcase();
  initTicker();
  initContact();
  ScrollTrigger.refresh();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
window.addEventListener('load', () => ScrollTrigger.refresh());
