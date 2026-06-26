/* ÁGUA-VIVA · interactions */

(() => {
  const intro    = document.getElementById('intro');
  const skipBtn  = document.getElementById('skipIntro');
  const nav      = document.getElementById('nav');
  const body     = document.body;

  body.classList.add('intro-active');

  const dismissIntro = () => {
    if (!intro || intro.dataset.dismissed) return;
    intro.dataset.dismissed = '1';
    intro.classList.add('skipping');
    setTimeout(() => {
      body.classList.remove('intro-active');
      intro.style.display = 'none';
    }, 1400);
  };

  // Auto-dismiss after intro CSS animation runs
  setTimeout(() => {
    body.classList.remove('intro-active');
  }, 6800);

  skipBtn?.addEventListener('click', dismissIntro);

  // Scroll background on nav
  const onScroll = () => {
    if (window.scrollY > 40) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Reveal on scroll
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

  // Subtle tilt on dish cards
  const tiltCards = document.querySelectorAll('[data-tilt]');
  tiltCards.forEach((card) => {
    card.addEventListener('mousemove', (ev) => {
      const r  = card.getBoundingClientRect();
      const x  = (ev.clientX - r.left) / r.width  - .5;
      const y  = (ev.clientY - r.top)  / r.height - .5;
      card.style.transform = `translateY(-10px) rotateX(${-y * 5}deg) rotateY(${x * 6}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  // Parallax: gentle drift on the hero jellyfish following mouse
  const heroJelly = document.querySelector('.hero-jelly');
  if (heroJelly && window.matchMedia('(pointer:fine)').matches) {
    document.addEventListener('mousemove', (ev) => {
      const x = (ev.clientX / window.innerWidth  - .5) * 18;
      const y = (ev.clientY / window.innerHeight - .5) * 14;
      heroJelly.style.translate = `${x}px ${y}px`;
    });
  }

  // Smooth nav anchor focus on click while intro is up (rare)
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      if (intro && !intro.dataset.dismissed) {
        e.preventDefault();
        dismissIntro();
        const target = a.getAttribute('href');
        setTimeout(() => {
          document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
        }, 1500);
      }
    });
  });
})();
