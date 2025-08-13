/* Prefers Reduced Motion */
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Utility: lazy load images with data-src */
function lazyLoadImages() {
  const images = document.querySelectorAll('img[data-src]');
  const fallback = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="15"><rect width="100%" height="100%" fill="%230a0a0a"/><rect x="1" y="1" width="8" height="13" rx="2" ry="2" fill="%23141414" stroke="%23666"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-size="2" fill="%238e2de2">KR</text></svg>');
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.onerror = () => { img.src = fallback; };
        img.src = img.getAttribute('data-src');
        img.removeAttribute('data-src');
        obs.unobserve(img);
      }
    });
  }, { rootMargin: '200px 0px' });

  images.forEach((img) => observer.observe(img));
}

/* Theme toggle */
function setupThemeToggle() {
  const root = document.documentElement;
  const btn = document.getElementById('themeToggle');
  const stored = localStorage.getItem('theme');
  if (stored) root.setAttribute('data-theme', stored);
  btn.textContent = root.getAttribute('data-theme') === 'light' ? 'Light' : 'Dark';
  btn.setAttribute('aria-pressed', root.getAttribute('data-theme') !== 'light');

  btn.addEventListener('click', () => {
    const current = root.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    btn.textContent = next === 'light' ? 'Light' : 'Dark';
    btn.setAttribute('aria-pressed', next !== 'light');
  });
}

/* HUD navbar auto-hide on scroll down */
function setupNavbarAutoHide() {
  const navbar = document.getElementById('navbar');
  let lastY = window.scrollY;
  window.addEventListener('scroll', () => {
    const currentY = window.scrollY;
    if (currentY > lastY + 8 && currentY > 80) {
      navbar.classList.add('hidden');
    } else if (currentY < lastY - 8) {
      navbar.classList.remove('hidden');
    }
    lastY = currentY;
  }, { passive: true });
}

/* GSAP hero, hover, entrances */
function runGsapAnimations() {
  if (typeof gsap === 'undefined') return;
  if (typeof ScrollTrigger !== 'undefined') {
    try { gsap.registerPlugin(ScrollTrigger); } catch {}
  }
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.from('.hero-title', { y: 40, opacity: 0, duration: 0.9 })
    .from('.hero-subtitle', { y: 20, opacity: 0, duration: 0.6 }, '-=0.4')
    .from('.hero-ctas .btn', { y: 10, opacity: 0, stagger: 0.1, duration: 0.4 }, '-=0.3');

  // Glitch/typing effect
  const heroText = document.getElementById('heroText');
  if (!prefersReduced && heroText) {
    const base = 'KRISH';
    const letters = 'KRISH'.split('');
    const scramble = () => {
      const glitch = letters
        .map((ch) => (Math.random() > 0.7 ? String.fromCharCode(33 + Math.random() * 94) : ch))
        .join('');
      heroText.textContent = glitch;
    };
    const type = () => {
      heroText.textContent = '';
      letters.forEach((ch, i) => {
        setTimeout(() => {
          heroText.textContent += ch;
        }, 80 * i);
      });
    };
    type();
    setInterval(() => {
      scramble();
      setTimeout(type, 500);
    }, 4000);
  }

  // Hover lift + scale + tilt for cards
  const posterCards = document.querySelectorAll('.poster-card');
  posterCards.forEach((card) => {
    const onEnter = () => gsap.to(card, { y: -8, scale: 1.05, duration: 0.25, overwrite: true });
    const onLeave = () => gsap.to(card, { y: 0, scale: 1, rotationX: 0, rotationY: 0, duration: 0.3, overwrite: true });
    const onMove = (e) => {
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / (rect.width / 2);
      const dy = (e.clientY - cy) / (rect.height / 2);
      const rotY = gsap.utils.clamp(-6, 6, dx * 8);
      const rotX = gsap.utils.clamp(-6, 6, -dy * 8);
      gsap.to(card, { rotationX: rotX, rotationY: rotY, transformPerspective: 800, transformOrigin: 'center', duration: 0.2, overwrite: true });
    };
    card.addEventListener('mouseenter', onEnter);
    card.addEventListener('mouseleave', onLeave);
    card.addEventListener('mousemove', onMove);
    card.addEventListener('focus', onEnter);
    card.addEventListener('blur', onLeave);
  });

  // Section entrances
  if (ScrollTrigger) {
    gsap.utils.toArray('.section .section-title').forEach((el) => {
      gsap.from(el, {
        scrollTrigger: { trigger: el, start: 'top 80%' },
        y: 24, opacity: 0, duration: 0.6,
      });
    });

    // Parallax background drift
    const bg = document.querySelector('.bg-layer');
    if (bg) {
      gsap.to(bg, {
        yPercent: prefersReduced ? 0 : 5,
        ease: 'none',
        scrollTrigger: { trigger: 'main', start: 'top top', end: 'bottom bottom', scrub: true },
      });
    }
  }
}

/* AOS */
function initAOS() {
  if (typeof AOS === 'undefined') return;
  AOS.init({
    once: true,
    duration: 700,
    easing: 'ease-out-cubic',
    offset: 60,
    disable: prefersReduced,
  });
}

/* Swiper carousels */
function initSwipers() {
  if (typeof Swiper === 'undefined') return;
  const common = {
    slidesPerView: 1.2,
    spaceBetween: 14,
    breakpoints: {
      520: { slidesPerView: 2.2 },
      760: { slidesPerView: 3.2 },
      1024: { slidesPerView: 4.2 },
      1320: { slidesPerView: 5.2 },
    },
    grabCursor: true,
    watchSlidesProgress: true,
    speed: 600,
    autoplay: prefersReduced ? false : { delay: 2500, disableOnInteraction: true },
  };

  const holly = new Swiper('#hollywood-swiper', { ...common, navigation: { nextEl: '.holly-next', prevEl: '.holly-prev' } });
  const boli = new Swiper('#bollywood-swiper', { ...common, navigation: { nextEl: '.boli-next', prevEl: '.boli-prev' } });
  const series = new Swiper('#series-swiper', { ...common, navigation: { nextEl: '.series-next', prevEl: '.series-prev' } });

  [holly, boli, series].forEach((sw) => {
    sw.el.addEventListener('mouseenter', () => sw.autoplay?.stop?.());
    sw.el.addEventListener('mouseleave', () => sw.autoplay?.start?.());
  });
}

/* Lottie loaders */
function loadLotties() {
  if (typeof lottie === 'undefined') return;
  const opts = (container, path, loop = true, autoplay = !prefersReduced) => ({
    container, renderer: 'svg', loop, autoplay, path,
    rendererSettings: { preserveAspectRatio: 'xMidYMid slice', progressiveLoad: true }
  });

  const lotties = [
    { id: 'lottie-spiderverse', file: '/assets/lotties/spiderverse_background.json' },
    { id: 'lottie-hud', file: '/assets/lotties/ironman_hud.json' },
    { id: 'lottie-hero-icon', file: '/assets/lotties/glitch_text.json' },
    { id: 'lottie-soundwave', file: '/assets/lotties/soundwave.json' },
    { id: 'lottie-instagram', file: '/assets/lotties/social_instagram.json' },
    { id: 'lottie-telegram', file: '/assets/lotties/social_telegram.json' },
    { id: 'lottie-hobby', file: '/assets/lotties/ironman_hud.json' },
    { id: 'lottie-skill', file: '/assets/lotties/ironman_hud.json' },
  ];

  lotties.forEach(({ id, file }) => {
    const container = document.getElementById(id);
    if (!container) return;
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          lottie.loadAnimation(opts(container, file));
          obs.unobserve(container);
        }
      });
    });
    io.observe(container);
  });

  // Sparkle hover for posters
  document.querySelectorAll('.poster-card .sparkle').forEach((el) => {
    const parent = el.closest('.poster-card');
    if (!parent) return;
    parent.addEventListener('mouseenter', () => {
      if (!el._anim) el._anim = lottie.loadAnimation(opts(el, '/assets/lotties/sparkle_hover.json', false));
      else el._anim.goToAndPlay(0);
    });
  });
}

/* Now Learning chip cycler */
function setupLearningTicker() {
  const el = document.getElementById('learningTopic');
  if (!el) return;
  const topics = [
    'JavaScript animations',
    'UI/UX',
    'Content strategy',
    'GSAP timelines',
    'Lottie optimization'
  ];
  let i = 0;
  setInterval(() => {
    i = (i + 1) % topics.length;
    el.textContent = topics[i];
  }, 2800);
}

/* Active nav underline on hashchange/scroll */
function setupActiveNav() {
  const links = document.querySelectorAll('.nav-link');
  const sections = Array.from(document.querySelectorAll('main section'));
  const setActive = (id) => {
    links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${id}`));
  };
  const onScroll = () => {
    let current = 'home';
    sections.forEach((sec) => {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= 120 && rect.bottom >= 120) current = sec.id;
    });
    setActive(current);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* Preloader */
function hidePreloader() {
  const pre = document.getElementById('preloader');
  if (!pre) return;
  pre.style.transition = 'opacity 600ms ease';
  pre.style.opacity = '0';
  setTimeout(() => pre.remove(), 620);
}

/* SFX (off by default) */
const SFX = (() => {
  let enabled = false;
  let clickAudio, enterAudio;
  function load() {
    if (clickAudio && enterAudio) return;
    try {
      clickAudio = new Audio();
      enterAudio = new Audio();
      // TODO: set small mp3/ogg sources
      clickAudio.volume = 0.15; enterAudio.volume = 0.15;
      clickAudio.preload = 'auto'; enterAudio.preload = 'auto';
    } catch {}
  }
  function setup() {
    const uiToggle = document.getElementById('toggleSfx');
    const headerToggle = document.getElementById('sfxToggle');
    if (!uiToggle || !headerToggle) return;
    const sync = () => { uiToggle.checked = enabled; headerToggle.textContent = enabled ? 'SFX On' : 'SFX Off'; headerToggle.setAttribute('aria-pressed', String(enabled)); };
    uiToggle.addEventListener('change', () => { enabled = uiToggle.checked; if (enabled) load(); sync(); });
    headerToggle.addEventListener('click', () => { enabled = !enabled; if (enabled) load(); sync(); });
    document.addEventListener('click', (e) => {
      if (!enabled) return;
      if ((e.target instanceof HTMLElement) && e.target.closest('.btn')) clickAudio?.play?.();
    });
  }
  function pageEnter() { if (enabled) enterAudio?.play?.(); }
  return { setup, pageEnter };
})();

/* Contact form demo */
function setupContactForm() {
  const form = document.getElementById('contactForm');
  const toast = document.getElementById('toast');
  if (!form || !toast) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    toast.hidden = false;
    toast.style.opacity = '0';
    requestAnimationFrame(() => {
      toast.style.transition = 'opacity 300ms ease, transform 300ms ease';
      toast.style.transform = 'translateY(0)';
      toast.style.opacity = '1';
    });
    setTimeout(() => {
      toast.style.opacity = '0';
      setTimeout(() => (toast.hidden = true), 320);
    }, 1800);
    form.reset();
  });
}

/* Year */
function setYear() {
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
}

/* Init */
window.addEventListener('DOMContentLoaded', () => {
  setYear();
  setupThemeToggle();
  setupNavbarAutoHide();
  setupActiveNav();
  initAOS();
  initSwipers();
  runGsapAnimations();
  loadLotties();
  lazyLoadImages();
  setupLearningTicker();
  setupContactForm();
  SFX.setup();
});

window.addEventListener('load', () => {
  hidePreloader();
  SFX.pageEnter();
});