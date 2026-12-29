
/* ==========================================================================
   IYAPPA HOME DECORS — Website Interactions
   Luxury Interior Design Studio | Palani
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion =
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Loader ---------- */

  window.addEventListener('load', () => {
    const loader = document.getElementById('loader');

    setTimeout(() => {
      if (loader) loader.classList.add('done');
    }, 900);
  });

  /* ---------- Footer Year ---------- */

  const yearEl = document.getElementById('year');

  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* ---------- Custom Cursor ---------- */

  const cursorDot = document.querySelector('.cursor-dot');
  const cursorRing = document.querySelector('.cursor-ring');

  const supportsCustomCursor =
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (cursorDot && cursorRing && supportsCustomCursor && !prefersReducedMotion) {
    let mouseX = 0;
    let mouseY = 0;
    let ringX = 0;
    let ringY = 0;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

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

    document
      .querySelectorAll('a, button, .mason-item, .ba-handle')
      .forEach((element) => {
        element.addEventListener('mouseenter', () => {
          cursorRing.classList.add('is-active');
        });

        element.addEventListener('mouseleave', () => {
          cursorRing.classList.remove('is-active');
        });
      });
  }

  /* ---------- Scroll Progress + Navbar ---------- */

  const progressBar = document.getElementById('scrollProgressBar');
  const navbar = document.getElementById('navbar');

  const onScroll = () => {
    const scrollTop = window.scrollY;

    const documentHeight =
      document.documentElement.scrollHeight - window.innerHeight;

    const percentage =
      documentHeight > 0
        ? (scrollTop / documentHeight) * 100
        : 0;

    if (progressBar) {
      progressBar.style.width = percentage + '%';
    }

    if (navbar) {
      navbar.classList.toggle('scrolled', scrollTop > 40);
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });

  onScroll();

  /* ---------- Mobile Navigation ---------- */

  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');

      hamburger.classList.toggle('open', isOpen);

      hamburger.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        hamburger.classList.remove('open');

        hamburger.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        navLinks.classList.remove('open');
        hamburger.classList.remove('open');

        hamburger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- Active Navigation on Scroll ---------- */

  const navAnchors = document.querySelectorAll('[data-nav]');

  const sections = Array.from(navAnchors)
    .map((link) => {
      const href = link.getAttribute('href');

      return href && href.startsWith('#')
        ? document.querySelector(href)
        : null;
    })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const activeId = '#' + entry.target.id;

            navAnchors.forEach((link) => {
              link.classList.toggle(
                'active',
                link.getAttribute('href') === activeId
              );
            });
          }
        });
      },
      {
        rootMargin: '-45% 0px -50% 0px'
      }
    );

    sections.forEach((section) => navObserver.observe(section));
  }

  /* ---------- Scroll Reveal ---------- */

  const revealElements = document.querySelectorAll(
    '.reveal, .reveal-up'
  );

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach((element) => {
      element.classList.add('in');
    });
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.15,
        rootMargin: '0px 0px -60px 0px'
      }
    );

    revealElements.forEach((element) => {
      revealObserver.observe(element);
    });
  }

  /* ---------- Animated Statistics ---------- */

  const statNumbers = document.querySelectorAll('.stat-num');

  const animateCounter = (element) => {
    const target = parseInt(element.dataset.count, 10) || 0;

    if (prefersReducedMotion) {
      element.textContent = target;
      return;
    }

    const duration = 1800;
    const startTime = performance.now();

    const updateCounter = (currentTime) => {
      const progress = Math.min(
        (currentTime - startTime) / duration,
        1
      );

      const eased = 1 - Math.pow(1 - progress, 3);

      element.textContent = Math.round(eased * target);

      if (progress < 1) {
        requestAnimationFrame(updateCounter);
      }
    };

    requestAnimationFrame(updateCounter);
  };

  if (statNumbers.length) {
    if (!('IntersectionObserver' in window)) {
      statNumbers.forEach(animateCounter);
    } else {
      const statsObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              observer.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.5
        }
      );

      statNumbers.forEach((element) => {
        statsObserver.observe(element);
      });
    }
  }

  /* ---------- Process Timeline ---------- */

  const timelineFill = document.getElementById('timelineFill');
  const timelineSection = document.querySelector('.timeline');

  if (timelineFill && timelineSection) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      timelineFill.style.width = '100%';
    } else {
      const timelineObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              timelineFill.style.width = '100%';
              observer.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.4
        }
      );

      timelineObserver.observe(timelineSection);
    }
  }

  /* ---------- Before / After Slider ---------- */

  const baSlider = document.getElementById('baSlider');
  const baAfterWrap = document.getElementById('baAfterWrap');
  const baHandle = document.getElementById('baHandle');

  if (baSlider && baAfterWrap && baHandle) {
    let dragging = false;

    const setPosition = (clientX) => {
      const rect = baSlider.getBoundingClientRect();

      if (!rect.width) return;

      let percentage =
        ((clientX - rect.left) / rect.width) * 100;

      percentage = Math.max(0, Math.min(100, percentage));

      baAfterWrap.style.width = percentage + '%';
      baHandle.style.left = percentage + '%';

      baHandle.setAttribute(
        'aria-valuenow',
        String(Math.round(percentage))
      );
    };

    const stopDragging = () => {
      dragging = false;
    };

    baSlider.addEventListener('mousedown', (e) => {
      dragging = true;
      setPosition(e.clientX);
    });

    window.addEventListener('mousemove', (e) => {
      if (dragging) {
        setPosition(e.clientX);
      }
    });

    window.addEventListener('mouseup', stopDragging);

    baSlider.addEventListener(
      'touchstart',
      (e) => {
        dragging = true;

        if (e.touches.length) {
          setPosition(e.touches[0].clientX);
        }
      },
      { passive: true }
    );

    window.addEventListener(
      'touchmove',
      (e) => {
        if (dragging && e.touches.length) {
          setPosition(e.touches[0].clientX);
        }
      },
      { passive: true }
    );

    window.addEventListener('touchend', stopDragging);
    window.addEventListener('touchcancel', stopDragging);

    baHandle.addEventListener('keydown', (e) => {
      const current =
        parseFloat(baHandle.style.left) || 50;

      let next = current;

      if (e.key === 'ArrowLeft') {
        next = Math.max(0, current - 5);
      } else if (e.key === 'ArrowRight') {
        next = Math.min(100, current + 5);
      } else {
        return;
      }

      e.preventDefault();

      baAfterWrap.style.width = next + '%';
      baHandle.style.left = next + '%';

      baHandle.setAttribute(
        'aria-valuenow',
        String(Math.round(next))
      );
    });
  }

  /* ---------- Testimonials Carousel ---------- */

  const testiTrack = document.getElementById('testiTrack');
  const testiDotsWrap = document.getElementById('testiDots');

  if (testiTrack && testiDotsWrap) {
    const cards = Array.from(
      testiTrack.querySelectorAll('.testi-card')
    );

    if (cards.length) {
      const getPerView = () => {
        if (window.innerWidth <= 560) return 1;
        if (window.innerWidth <= 1080) return 2;
        return 3;
      };

      let perView = getPerView();
      let pages = Math.max(1, cards.length - perView + 1);
      let index = 0;
      let autoTimer = null;

      const goTo = (page) => {
        index = Math.max(0, Math.min(pages - 1, page));

        const cardWidth =
          cards[0].getBoundingClientRect().width + 26;

        testiTrack.style.transform =
          `translateX(-${index * cardWidth}px)`;

        testiDotsWrap.querySelectorAll('button').forEach(
          (dot, dotIndex) => {
            dot.classList.toggle('active', dotIndex === index);
          }
        );
      };

      const buildDots = () => {
        pages = Math.max(1, cards.length - perView + 1);

        index = Math.min(index, pages - 1);

        testiDotsWrap.innerHTML = '';

        for (let i = 0; i < pages; i++) {
          const dot = document.createElement('button');

          dot.type = 'button';

          dot.setAttribute(
            'aria-label',
            'Show testimonial group ' + (i + 1)
          );

          dot.addEventListener('click', () => {
            goTo(i);
          });

          testiDotsWrap.appendChild(dot);
        }

        goTo(index);
      };

      const stopAutoSlide = () => {
        if (autoTimer) {
          clearInterval(autoTimer);
          autoTimer = null;
        }
      };

      const startAutoSlide = () => {
        if (prefersReducedMotion || pages <= 1) return;

        stopAutoSlide();

        autoTimer = setInterval(() => {
          goTo((index + 1) % pages);
        }, 5000);
      };

      buildDots();
      startAutoSlide();

      testiTrack.addEventListener('mouseenter', stopAutoSlide);
      testiTrack.addEventListener('mouseleave', startAutoSlide);

      testiTrack.addEventListener('focusin', stopAutoSlide);
      testiTrack.addEventListener('focusout', startAutoSlide);

      window.addEventListener('resize', () => {
        const newPerView = getPerView();

        if (newPerView !== perView) {
          perView = newPerView;

          buildDots();
          startAutoSlide();
        } else {
          goTo(index);
        }
      });
    }
  }

  /* ---------- FAQ Accordion ---------- */

  document.querySelectorAll('.acc-item').forEach((item) => {
    const head = item.querySelector('.acc-head');
    const body = item.querySelector('.acc-body');

    if (!head || !body) return;

    head.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');

      document.querySelectorAll('.acc-item.open').forEach(
        (openItem) => {
          if (openItem !== item) {
            openItem.classList.remove('open');

            const openHead =
              openItem.querySelector('.acc-head');

            const openBody =
              openItem.querySelector('.acc-body');

            if (openHead) {
              openHead.setAttribute('aria-expanded', 'false');
            }

            if (openBody) {
              openBody.style.maxHeight = null;
            }
          }
        }
      );

      item.classList.toggle('open', !isOpen);

      head.setAttribute(
        'aria-expanded',
        String(!isOpen)
      );

      body.style.maxHeight = !isOpen
        ? body.scrollHeight + 'px'
        : null;
    });
  });

  /* ---------- Contact Service Select ---------- */

  const serviceSelect = document.getElementById('fService');

  if (serviceSelect) {
    serviceSelect.classList.toggle(
      'filled',
      !!serviceSelect.value
    );

    serviceSelect.addEventListener('change', () => {
      serviceSelect.classList.toggle(
        'filled',
        !!serviceSelect.value
      );
    });
  }

  
  /* ---------- Contact Form - Database + WhatsApp Integration ---------- */

  const contactForm = document.getElementById('contactForm');
  const formNote = document.getElementById('formNote');

  if (contactForm && formNote) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name = document.getElementById('fName')?.value.trim() || '';
      const phone = document.getElementById('fPhone')?.value.trim() || '';
      const email = document.getElementById('fEmail')?.value.trim() || '';
      const service = document.getElementById('fService')?.value.trim() || '';
      const message = document.getElementById('fMsg')?.value.trim() || '';

      const submitButton = contactForm.querySelector(
        'button[type="submit"]'
      );

      if (!name || !phone || !service) {
        formNote.textContent = 'Please fill in all required fields.';
        return;
      }

      const originalButtonText = submitButton
        ? submitButton.textContent
        : 'Send Enquiry';

      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = 'Submitting...';
      }

      formNote.textContent = 'Saving your enquiry. Please wait...';

      const whatsappMessage = [
        'Hello Iyappa Home Decors!',
        '',
        'I would like to enquire about your services.',
        '',
        'Name: ' + name,
        'Phone: ' + phone,
        'Email: ' + (email || 'Not provided'),
        'Service: ' + service,
        'Message: ' + (message || 'No additional message'),
        '',
        'Please contact me regarding this enquiry.'
      ].join('\n');

      const whatsappURL =
        'https://wa.me/919442837017?text=' +
        encodeURIComponent(whatsappMessage);

      // Open a blank tab immediately to avoid popup blocking
      const whatsappWindow = window.open('about:blank', '_blank');

      try {
        const response = await fetch(
          'https://iyappa-home-decors-api.onrender.com/api/enquiries',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              name,
              phone,
              email: email || null,
              service,
              message
            })
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || 'Unable to save your enquiry.'
          );
        }

        formNote.textContent =
          'Your enquiry has been saved successfully! Opening WhatsApp...';

        if (whatsappWindow && !whatsappWindow.closed) {
          whatsappWindow.location.href = whatsappURL;
        } else {
          const link = document.createElement('a');
          link.href = whatsappURL;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          link.textContent = 'Click here to send your enquiry on WhatsApp';
          link.style.display = 'inline-block';
          link.style.marginTop = '8px';
          link.style.color = '#C6A15B';

          formNote.textContent =
            'Your enquiry is saved. Please use this link to send it on WhatsApp: ';

          formNote.appendChild(link);
        }

        contactForm.reset();

        if (serviceSelect) {
          serviceSelect.classList.remove('filled');
        }

      } catch (error) {
        if (whatsappWindow && !whatsappWindow.closed) {
          whatsappWindow.close();
        }

        console.error('Enquiry submission error:', error);

        formNote.textContent =
          error.message ||
          'Something went wrong. Please try again.';
      } finally {
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.textContent = originalButtonText;
        }
      }
    });
  }
})();