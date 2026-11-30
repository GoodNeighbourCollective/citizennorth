/* Citizen North — site script: menu, header, reveals, statement, services preview, work filter. */
(() => {
  const qs = (s, r = document) => r.querySelector(s);
  const qsa = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  /* Header rule once the page moves */
  const header = qs('.header');
  const onScroll = () => header && header.classList.toggle('is-scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Phone menu */
  const toggle = qs('.nav-toggle');
  const overlay = qs('.nav-overlay');
  if (toggle && overlay) {
    const set = (open) => {
      overlay.classList.toggle('is-open', open);
      document.body.classList.toggle('nav-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? 'Close' : 'Menu';
    };
    toggle.addEventListener('click', () => set(!overlay.classList.contains('is-open')));
    qsa('a', overlay).forEach((a) => a.addEventListener('click', () => set(false)));
    addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
  }

  /* Reveal once on scroll */
  const rv = qsa('.rv, .js-reveal, .js-reveal-up, .js-reveal-fade').filter((el) => !el.matches('figure') && !el.querySelector('img, [role=img], .lb-placeholder'));
  if (rv.length && 'IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    rv.forEach((el) => io.observe(el));
  } else rv.forEach((el) => el.classList.add('is-in'));

  /* Statement: words light up as it scrolls through the middle of the screen */
  const st = qs('[data-statement]');
  if (st) {
    const walk = (node) => [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((w) => {
          if (!w.trim()) { frag.appendChild(document.createTextNode(w)); return; }
          const s = document.createElement('span'); s.className = 'w'; s.textContent = w; frag.appendChild(s);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
    walk(st);
    const words = qsa('.w', st);
    if (reduce) words.forEach((w) => w.classList.add('is-lit'));
    else {
      const paint = () => {
        const r = st.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (innerHeight * .8 - r.top) / (r.height + innerHeight * .35)));
        const n = Math.round(p * words.length);
        words.forEach((w, i) => w.classList.toggle('is-lit', i < n));
      };
      addEventListener('scroll', paint, { passive: true }); addEventListener('resize', paint); paint();
    }
  }


  /* Featured projects: as the next card slides up, the pinned one shrinks to 92% and dims */
  const feats = qsa('.feat__item');
  if (feats.length > 1 && !reduce) {
    const medias = feats.map((f) => qs('.feat__media', f));
    const hh = () => (header ? header.offsetHeight : 0);
    const step = () => {
      const vh = innerHeight, top = hh();
      if (innerWidth <= 700) { medias.forEach((m) => { m.style.removeProperty('--s'); m.style.removeProperty('--dim'); }); return; }
      feats.forEach((f, i) => {
        const next = feats[i + 1];
        let p = 0;
        /* recede fast: fully shrunk and dimmed once the next card has risen about a fifth of the screen */
        if (next) p = Math.min(1, Math.max(0, (vh - next.getBoundingClientRect().top) / (vh * 0.18)));
        medias[i].style.setProperty('--s', (1 - 0.08 * p).toFixed(4));
        medias[i].style.setProperty('--dim', (0.45 * p).toFixed(3));
      });
    };
    addEventListener('scroll', step, { passive: true }); addEventListener('resize', step); step();
  }


  /* About: in-house stages, one list at a time */
  const tabs = qsa('.eng__tab');
  if (tabs.length) {
    const panels = qsa('.eng__panel');
    const pick = (i) => {
      tabs.forEach((t, j) => { t.classList.toggle('is-active', i === j); t.setAttribute('aria-pressed', String(i === j)); });
      panels.forEach((p, j) => p.classList.toggle('is-active', i === j));
    };
    tabs.forEach((t, i) => { t.addEventListener('click', () => pick(i)); t.addEventListener('mouseenter', () => pick(i)); });
  }

  /* Testimonials: previous / next */
  qsa('[data-quotes]').forEach((stage) => {
    const slides = qsa('[data-slide]', stage);
    const sec = stage.closest('section');
    const count = qs('.quotes__count b', sec);
    let i = 0;
    const go = (n) => {
      i = (n + slides.length) % slides.length;
      slides.forEach((s, j) => s.classList.toggle('is-active', i === j));
      if (count) count.textContent = String(i + 1).padStart(2, '0');
    };
    qs('[data-prev]', sec)?.addEventListener('click', () => go(i - 1));
    qs('[data-next]', sec)?.addEventListener('click', () => go(i + 1));
  });

  /* Services list: hover a row to change the preview photo */
  const make = qs('.make');
  if (make) {
    const rows = qsa('.make__list li', make);
    const imgs = qsa('.make__frame img', make);
    const cap = qs('.make__cap-name', make);
    const num = qs('.make__cap-num', make);
    const show = (i) => {
      rows.forEach((r, j) => r.classList.toggle('is-active', i === j));
      imgs.forEach((im, j) => im.classList.toggle('is-active', i === j));
      if (cap) cap.textContent = rows[i].dataset.name;
      if (num) num.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(rows.length).padStart(2, '0');
    };
    rows.forEach((r, i) => { r.addEventListener('mouseenter', () => show(i)); r.addEventListener('focusin', () => show(i)); });
    if (rows.length) show(0);
  }

  /* Work page: filter by kind of work, or open Brands and pick a hotel brand */
  const filters = qsa('.work-filter[data-filter]');
  if (filters.length) {
    const items = qsa('.wk, .work-page-item');
    const count = qs('#filterCount');
    const panel = qs('#brandPanel');
    const grid = qs('#workGrid');
    const show = (test, label, filtered = true) => {
      if (grid) grid.classList.toggle('is-filtered', filtered);
      let n = 0;
      items.forEach((it) => { const on = test(it); it.classList.toggle('is-hidden', !on); if (on) n++; });
      if (count) count.textContent = (label ? label + ': ' : '') + n + (n === 1 ? ' project' : ' projects');
    };
    const activate = (b) => filters.forEach((x) => { x.classList.toggle('is-active', x === b); x.setAttribute('aria-pressed', String(x === b)); });
    filters.forEach((b) => b.addEventListener('click', () => {
      activate(b);
      const f = b.dataset.filter;
      if (panel) panel.hidden = f !== 'brands';
      if (f === 'brands') { show(() => true, '', false); return; }
      if (f === 'all') { show(() => true, '', false); return; }
      show((it) => f === 'all' || (it.dataset.category || '').split(' ').includes(f));
    }));
    qsa('[data-brand-pick]').forEach((p) => p.addEventListener('click', () => {
      const brand = p.dataset.brandPick;
      qsa('[data-brand-pick]').forEach((x) => x.classList.toggle('is-active', x === p));
      show((it) => it.dataset.brand === brand, p.querySelector('.wb__name').textContent);
      qs('#workGrid')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }));
  }
})();
