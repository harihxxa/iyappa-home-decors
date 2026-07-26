      
/* ==========================================================================
   IYAPPA HOME DECORS — interactions
   ========================================================================== */
(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Loader ---------- */
  window.addEventListener('load', () => {
    const loader = document.getElementById('loader');
    setTimeout(() => loader && loader.classList.add('done'), 900);
  });

  /* ---------- Footer year ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Custom cursor ---------- */
  const cursorDot = document.querySelector('.cursor-dot');
  const cursorRing = document.querySelector('.cursor-ring');
  if (cursorDot && cursorRing && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    let ringX = 0, ringY = 0, mouseX = 0, mouseY = 0;
    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX; mouseY = e.clientY;
      cursorDot.style.left = mouseX + 'px';
      cursorDot.style.top = mouseY + 'px';
    });
    const animateRing = () => {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      cursorRing.style.left = ringX + 'px';
      cursorRing.style.top = ringY + 'px';
      requestAnimationFrame(animateRing);
    };
    animateRing();
    document.querySelectorAll('a, button, .mason-item, .ba-handle').forEach(el => {
      el.addEventListener('mouseenter', () => cursorRing.classList.add('is-active'));
      el.addEventListener('mouseleave', () => cursorRing.classList.remove('is-active'));
    });
  }

  /* ---------- Scroll progress + navbar state ---------- */
  const progressBar = document.getElementById('scrollProgressBar');
  const navbar = document.getElementById('navbar');
  const onScroll = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    if (progressBar) progressBar.style.width = pct + '%';
    if (navbar) navbar.classList.toggle('scrolled', scrollTop > 40);
  };
  document.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      hamburger.classList.toggle('open', isOpen);
      hamburger.setAttribute('aria-expanded', String(isOpen));
    });
    navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    }));
  }

  /* ---------- Active nav link on scroll ---------- */
  const navAnchors = document.querySelectorAll('[data-nav]');
  const sections = Array.from(navAnchors).map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if (sections.length) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = '#' + entry.target.id;
          navAnchors.forEach(a => a.classList.toggle('active', a.getAttribute('href') === id));
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => navObserver.observe(s));
  }

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll('.reveal, .reveal-up');
  if (revealEls.length) {
    if (prefersReducedMotion) {
      revealEls.forEach(el => el.classList.add('in'));
    } else {
      const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
      revealEls.forEach(el => revealObserver.observe(el));
    }
  }

  /* ---------- Animated counters ---------- */
  const statNums = document.querySelectorAll('.stat-num');
  if (statNums.length) {
    const animateCount = (el) => {
      const target = parseInt(el.dataset.count, 10) || 0;
      const duration = 1800;
      const start = performance.now();
      const step = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * target);
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const statObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          statObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    statNums.forEach(el => statObserver.observe(el));
  }

  /* ---------- Process timeline fill ---------- */
  const timelineFill = document.getElementById('timelineFill');
  const timelineSection = document.querySelector('.timeline');
  if (timelineFill && timelineSection) {
    const timelineObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          timelineFill.style.width = '100%';
          timelineObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    timelineObserver.observe(timelineSection);
  }

  /* ---------- Before / After slider ---------- */
  const baSlider = document.getElementById('baSlider');
  const baAfterWrap = document.getElementById('baAfterWrap');
  const baHandle = document.getElementById('baHandle');
  if (baSlider && baAfterWrap && baHandle) {
    let dragging = false;

    const setPosition = (clientX) => {
      const rect = baSlider.getBoundingClientRect();
      let pct = ((clientX - rect.left) / rect.width) * 100;
      pct = Math.max(0, Math.min(100, pct));
      baAfterWrap.style.width = pct + '%';
      baHandle.style.left = pct + '%';
      baHandle.setAttribute('aria-valuenow', String(Math.round(pct)));
    };

    const start = () => { dragging = true; };
    const stop = () => { dragging = false; };
    const move = (e) => {
      if (!dragging) return;
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      setPosition(clientX);
    };

    baHandle.addEventListener('mousedown', start);
    baSlider.addEventListener('mousedown', (e) => { start(); setPosition(e.clientX); });
    window.addEventListener('mouseup', stop);
    window.addEventListener('mousemove', move);

    baHandle.addEventListener('touchstart', start, { passive: true });
    baSlider.addEventListener('touchstart', (e) => { start(); setPosition(e.touches[0].clientX); }, { passive: true });
    window.addEventListener('touchend', stop);
    window.addEventListener('touchmove', move, { passive: true });

    baHandle.addEventListener('keydown', (e) => {
      const current = parseFloat(baHandle.style.left) || 50;
      if (e.key === 'ArrowLeft') { baAfterWrap.style.width = Math.max(0, current - 5) + '%'; baHandle.style.left = Math.max(0, current - 5) + '%'; }
      if (e.key === 'ArrowRight') { baAfterWrap.style.width = Math.min(100, current + 5) + '%'; baHandle.style.left = Math.min(100, current + 5) + '%'; }
    });
  }

  /* ---------- Testimonials carousel ---------- */
  const testiTrack = document.getElementById('testiTrack');
  const testiDotsWrap = document.getElementById('testiDots');
  if (testiTrack && testiDotsWrap) {
    const cards = testiTrack.querySelectorAll('.testi-card');
    const getPerView = () => window.innerWidth <= 560 ? 1 : window.innerWidth <= 1080 ? 2 : 3;
    let perView = getPerView();
    let pages = Math.max(1, cards.length - perView + 1);
    let index = 0;

    const buildDots = () => {
      testiDotsWrap.innerHTML = '';
      pages = Math.max(1, cards.length - perView + 1);
      for (let i = 0; i < pages; i++) {
        const dot = document.createElement('button');
        dot.setAttribute('aria-label', 'Show testimonial group ' + (i + 1));
        if (i === 0) dot.classList.add('active');
        dot.addEventListener('click', () => goTo(i));
        testiDotsWrap.appendChild(dot);
      }
    };

    const goTo = (i) => {
      index = Math.max(0, Math.min(pages - 1, i));
      const cardWidth = cards[0].getBoundingClientRect().width + 26;
      testiTrack.style.transform = `translateX(-${index * cardWidth}px)`;
      testiDotsWrap.querySelectorAll('button').forEach((d, di) => d.classList.toggle('active', di === index));
    };

    buildDots();

    let autoTimer = setInterval(() => {
      goTo((index + 1) % pages);
    }, 5000);

    testiTrack.addEventListener('mouseenter', () => clearInterval(autoTimer));
    testiTrack.addEventListener('mouseleave', () => {
      autoTimer = setInterval(() => goTo((index + 1) % pages), 5000);
    });

    window.addEventListener('resize', () => {
      const newPerView = getPerView();
      if (newPerView !== perView) {
        perView = newPerView;
        buildDots();
        index = 0;
        testiTrack.style.transform = 'translateX(0)';
      }
    });
  }

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll('.acc-item').forEach(item => {
    const head = item.querySelector('.acc-head');
    const body = item.querySelector('.acc-body');
    head.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.acc-item.open').forEach(openItem => {
        if (openItem !== item) {
          openItem.classList.remove('open');
          openItem.querySelector('.acc-head').setAttribute('aria-expanded', 'false');
          openItem.querySelector('.acc-body').style.maxHeight = null;
        }
      });
      item.classList.toggle('open', !isOpen);
      head.setAttribute('aria-expanded', String(!isOpen));
      body.style.maxHeight = !isOpen ? body.scrollHeight + 'px' : null;
    });
  });

  /* ---------- Floating label select fill state ---------- */
  const serviceSelect = document.getElementById('fService');
  if (serviceSelect) {
    serviceSelect.addEventListener('change', () => {
      serviceSelect.classList.toggle('filled', !!serviceSelect.value);
    });
  }

  /* ---------- Contact form (front-end only) ---------- */
  const contactForm = document.getElementById('contactForm');
  const formNote = document.getElementById('formNote');
  if (contactForm && formNote) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('fName').value.trim();
      formNote.textContent = `Thank you${name ? ', ' + name : ''} — we've received your enquiry and will call you shortly. For an immediate response, WhatsApp us at +91 94428 37017.`;
      contactForm.reset();
      serviceSelect && serviceSelect.classList.remove('filled');
    });
  }

})();