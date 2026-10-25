/* ÁGUA-VIVA · interactions */

(() => {
  const root     = document.documentElement;
  const body     = document.body;
  const intro    = document.getElementById('intro');
  const nav      = document.getElementById('nav');
  const navToggle = document.getElementById('navToggle');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Intro → hero hand-off ---------- */
  const INTRO_MS = 2600; // when the jellyfish has left and the overlay is fading

  const ready = () => {
    if (body.classList.contains('is-ready')) return;
    body.classList.remove('intro-active');
    body.classList.add('is-ready');
    try { sessionStorage.setItem('av-intro', '1'); } catch (e) {}
  };

  const skipIntro = () => {
    if (!intro || intro.dataset.dismissed) return;
    intro.dataset.dismissed = '1';
    intro.classList.add('skipping');
    ready();
  };

  if (!intro || root.classList.contains('no-intro')) {
    // Next frame so the hero entrance transition actually runs
    requestAnimationFrame(() => requestAnimationFrame(ready));
  } else {
    body.classList.add('intro-active');
    setTimeout(() => {
      intro.dataset.dismissed = '1';
      ready();
    }, INTRO_MS);
    intro.addEventListener('animationend', (e) => {
      if (e.target === intro) intro.style.display = 'none';
    });
    ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((type) =>
      window.addEventListener(type, skipIntro, { once: true, passive: true })
    );
  }

  /* ---------- Nav ---------- */
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 24);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  };
  navToggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.querySelectorAll('.nav-links a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      navToggle.focus();
    }
  });

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

  document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));

  /* ---------- Open / closed status (Lisbon time) ---------- */
  const OPEN = 9, CLOSE = 16, CLOSED_DAY = 3; // Wednesday
  const DAYS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

  const lisbonNow = () => {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Lisbon', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false,
    }).formatToParts(new Date());
    const get = (t) => parts.find((p) => p.type === t)?.value;
    const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
    return { day, hour: Number(get('hour')) % 24 + Number(get('minute')) / 60 };
  };

  const renderStatus = () => {
    const { day, hour } = lisbonNow();
    if (day < 0) return;

    const isOpen = day !== CLOSED_DAY && hour >= OPEN && hour < CLOSE;
    const status = document.querySelector('[data-status]');
    const label  = document.querySelector('[data-status-label]');
    const detail = document.querySelector('[data-status-detail]');

    let next;
    if (isOpen) {
      next = 'Até às 16:00 · fechado à 4ª';
    } else {
      let offset = day !== CLOSED_DAY && hour < OPEN ? 0 : 1;
      while ((day + offset) % 7 === CLOSED_DAY) offset++;
      const when = offset === 0 ? 'hoje' : offset === 1 ? 'amanhã' : DAYS[(day + offset) % 7];
      next = `Abre ${when} às 9:00`;
    }

    status.classList.add(isOpen ? 'is-open' : 'is-closed');
    label.textContent = isOpen ? 'Aberto agora' : 'Fechado agora';
    detail.textContent = next;

    document.querySelector(`.hours [data-day="${day}"]`)?.classList.add('is-today');
  };
  renderStatus();

  /* ---------- Hero jellyfish follows the cursor, with easing ---------- */
  const jelly = document.querySelector('.hero-jelly');
  if (jelly && !reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;

    const tick = () => {
      x += (tx - x) * 0.06;
      y += (ty - y) * 0.06;
      jelly.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.05 ? requestAnimationFrame(tick) : 0;
    };

    window.addEventListener('pointermove', (ev) => {
      if (window.scrollY > window.innerHeight) return;
      tx = (ev.clientX / window.innerWidth  - .5) * 22;
      ty = (ev.clientY / window.innerHeight - .5) * 16;
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });
  }
})();
