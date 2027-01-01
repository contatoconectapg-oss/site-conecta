/**
 * Conecta — Interactive behaviors
 * Mobile drawer, FAQ accordion, Gallery carousel (mobile), Lightbox & scroll polish
 */

document.addEventListener('DOMContentLoaded', () => {
  /* ------------------------------------------------------------------
   * Sticky Header Shadow on Scroll
   * ------------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  const updateHeader = () => {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 12);
  };
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  /* ------------------------------------------------------------------
   * Mobile Menu Drawer
   * ------------------------------------------------------------------ */
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const iconOpen = document.getElementById('menu-icon-open');
  const iconClose = document.getElementById('menu-icon-close');

  const setMenuOpen = (isOpen) => {
    if (!menuBtn || !mobileDrawer) return;
    mobileDrawer.classList.toggle('open', isOpen);
    menuBtn.setAttribute('aria-expanded', String(isOpen));
    menuBtn.setAttribute('aria-label', isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
    if (iconOpen && iconClose) {
      iconOpen.style.display = isOpen ? 'none' : 'block';
      iconClose.style.display = isOpen ? 'block' : 'none';
    }
  };

  if (menuBtn && mobileDrawer) {
    menuBtn.addEventListener('click', () => {
      const open = mobileDrawer.classList.contains('open');
      setMenuOpen(!open);
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('open')) {
        setMenuOpen(false);
        menuBtn.focus();
      }
    });
  }

  /* ------------------------------------------------------------------
   * FAQ Accordion
   * ------------------------------------------------------------------ */
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-question');
    if (!trigger) return;
    trigger.addEventListener('click', () => {
      const isOpen = item.getAttribute('data-open') === 'true';
      faqItems.forEach((other) => {
        other.setAttribute('data-open', 'false');
        const btn = other.querySelector('.faq-question');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.setAttribute('data-open', 'true');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ------------------------------------------------------------------
   * Gallery Carousel Controls (Mobile)
   * ------------------------------------------------------------------ */
  const track = document.getElementById('gallery-track');
  const cards = track ? Array.from(track.querySelectorAll('.gallery-card')) : [];
  const dotsContainer = document.getElementById('gallery-dots');
  const prevBtn = document.getElementById('gallery-prev');
  const nextBtn = document.getElementById('gallery-next');

  if (track && cards.length > 0 && dotsContainer) {
    let currentIndex = 0;

    // Create dot buttons
    const dots = cards.map((_, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = idx === 0 ? 'carousel-dot active' : 'carousel-dot';
      dot.setAttribute('aria-label', `Ver foto ${idx + 1} de ${cards.length}`);
      dot.addEventListener('click', () => scrollToCard(idx));
      dotsContainer.appendChild(dot);
      return dot;
    });

    const updateDots = (idx) => {
      currentIndex = Math.max(0, Math.min(cards.length - 1, idx));
      dots.forEach((d, i) => d.classList.toggle('active', i === currentIndex));
    };

    const scrollToCard = (idx) => {
      const target = cards[Math.max(0, Math.min(cards.length - 1, idx))];
      if (!target) return;
      track.scrollTo({
        left: target.offsetLeft - track.offsetLeft,
        behavior: 'smooth',
      });
      updateDots(idx);
    };

    if (prevBtn) {
      prevBtn.addEventListener('click', () => scrollToCard(currentIndex - 1));
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => scrollToCard(currentIndex + 1));
    }

    let scrollTimer;
    track.addEventListener(
      'scroll',
      () => {
        clearTimeout(scrollTimer);
        scrollTimer = setTimeout(() => {
          const trackCenter = track.scrollLeft + track.clientWidth * 0.3;
          let closestIdx = 0;
          let closestDist = Infinity;
          cards.forEach((card, i) => {
            const dist = Math.abs(card.offsetLeft - track.offsetLeft - trackCenter + track.clientWidth * 0.25);
            if (dist < closestDist) {
              closestDist = dist;
              closestIdx = i;
            }
          });
          updateDots(closestIdx);
        }, 60);
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------
   * Gallery Lightbox Modal
   * ------------------------------------------------------------------ */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxDesc = document.getElementById('lightbox-desc');
  const lightboxClose = document.getElementById('lightbox-close');
  let lastFocused = null;

  const openLightbox = (card) => {
    if (!lightbox || !lightboxImg) return;
    const img = card.querySelector('img');
    const title = card.querySelector('h3');
    const desc = card.querySelector('p');
    if (!img) return;
    lastFocused = document.activeElement;
    lightboxImg.src = img.currentSrc || img.src;
    lightboxImg.alt = img.alt;
    if (lightboxTitle && title) lightboxTitle.textContent = title.textContent;
    if (lightboxDesc && desc) lightboxDesc.textContent = desc.textContent;
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (lightboxClose) lightboxClose.focus();
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  };

  cards.forEach((card) => {
    card.addEventListener('click', () => openLightbox(card));
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox && lightbox.classList.contains('open')) {
      closeLightbox();
    }
  });

  /* ------------------------------------------------------------------
   * Scroll Reveal (Subtle Progressive Enhancement)
   * ------------------------------------------------------------------ */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length > 0) {
    document.documentElement.classList.add('js-reveal');
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -16px 0px' }
    );
    reveals.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.95) {
        el.classList.add('visible');
      } else {
        observer.observe(el);
      }
    });
  } else {
    reveals.forEach((el) => el.classList.add('visible'));
  }
});
