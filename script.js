/**
 * script.js – Mangalam HDPE Pipes Product Page
 * Handles: sticky header, image carousel + zoom, FAQ accordion,
 *          applications carousel, process tabs, mobile nav
 */

'use strict';

/* ==========================================================
   STICKY HEADER
   Shows when user scrolls past the main hero fold (first 100vh).
   Hides when user scrolls back up above that threshold.
   ========================================================== */
(function initStickyHeader() {
  const stickyHeader = document.getElementById('stickyHeader');
  if (!stickyHeader) return;

  const THRESHOLD = window.innerHeight * 0.8; // ~80vh
  let lastScrollY = window.scrollY;
  let ticking = false;

  function updateHeader() {
    const scrollY = window.scrollY;

    if (scrollY > THRESHOLD && scrollY > lastScrollY) {
      // Scrolled past fold AND going down → show sticky header
      stickyHeader.classList.add('visible');
    } else if (scrollY <= THRESHOLD || scrollY < lastScrollY) {
      // Back above fold OR scrolling up → hide sticky header
      stickyHeader.classList.remove('visible');
    }

    lastScrollY = scrollY;
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(updateHeader);
      ticking = true;
    }
  }, { passive: true });
})();


/* ==========================================================
   MOBILE NAV TOGGLE
   ========================================================== */
(function initMobileNav() {
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobileNav');
  if (!hamburger || !mobileNav) return;

  hamburger.addEventListener('click', () => {
    const isOpen = hamburger.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', String(isOpen));
    mobileNav.classList.toggle('open', isOpen);
    mobileNav.setAttribute('aria-hidden', String(!isOpen));
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!hamburger.contains(e.target) && !mobileNav.contains(e.target)) {
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      mobileNav.classList.remove('open');
      mobileNav.setAttribute('aria-hidden', 'true');
    }
  });
})();


/* ==========================================================
   IMAGE CAROUSEL WITH ZOOM
   – Arrow navigation & thumbnail navigation
   – Hover zoom: magnifier lens + floating zoom preview panel
   ========================================================== */
(function initCarousel() {
  const track       = document.getElementById('carouselTrack');
  const prevBtn     = document.getElementById('prevBtn');
  const nextBtn     = document.getElementById('nextBtn');
  const thumbs      = document.querySelectorAll('.carousel__thumb');
  const zoomPreview = document.getElementById('zoomPreview');
  const zoomPrevImg = document.getElementById('zoomPreviewImg');
  const slides      = document.querySelectorAll('.carousel__slide');

  if (!track || !slides.length) return;

  let currentIndex = 0;
  const total = slides.length;

  /* ---- Navigation ---- */
  function goTo(index) {
    // Wrap around
    currentIndex = ((index % total) + total) % total;
    track.style.transform = `translateX(-${currentIndex * 100}%)`;

    // Update thumbnails
    thumbs.forEach((t, i) => {
      const isActive = parseInt(t.dataset.index, 10) === currentIndex;
      t.classList.toggle('active', isActive);
      t.setAttribute('aria-selected', String(isActive));
    });
  }

  prevBtn.addEventListener('click', () => goTo(currentIndex - 1));
  nextBtn.addEventListener('click', () => goTo(currentIndex + 1));

  // Keyboard support on carousel
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') goTo(currentIndex - 1);
    if (e.key === 'ArrowRight') goTo(currentIndex + 1);
  });

  // Thumbnail clicks
  thumbs.forEach((thumb) => {
    thumb.addEventListener('click', () => {
      const idx = parseInt(thumb.dataset.index, 10);
      goTo(idx);
    });
  });

  // Touch/swipe support
  let touchStartX = 0;
  track.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });
  track.addEventListener('touchend', (e) => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      diff > 0 ? goTo(currentIndex + 1) : goTo(currentIndex - 1);
    }
  });

  /* ---- Zoom Feature ---- */
  /**
   * On mouse enter a slide:
   *   1. Show the magnifier lens circle (follows cursor)
   *   2. Show the floating zoom-preview panel with the same image zoomed in
   *
   * Zoom factor: 2.5× – the background-position of the lens mirrors
   * where the cursor is relative to the image, creating a true loupe effect.
   */
  const ZOOM_FACTOR = 2.5;

  slides.forEach((slide) => {
    const lens = slide.querySelector('.zoom-lens');
    const img  = slide.querySelector('img');
    if (!lens || !img) return;

    function onMouseMove(e) {
      const rect = slide.getBoundingClientRect();
      // Cursor position relative to slide
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // Lens dimensions
      const lw = lens.offsetWidth;
      const lh = lens.offsetHeight;

      // Clamp lens position so it stays inside the image
      const lx = Math.max(0, Math.min(x - lw / 2, rect.width  - lw));
      const ly = Math.max(0, Math.min(y - lh / 2, rect.height - lh));

      lens.style.left = `${lx}px`;
      lens.style.top  = `${ly}px`;

      // The lens shows a zoomed slice of the image via background
      lens.style.backgroundImage  = `url('${img.src}')`;
      lens.style.backgroundSize   = `${rect.width * ZOOM_FACTOR}px ${rect.height * ZOOM_FACTOR}px`;
      lens.style.backgroundPosition =
        `-${lx * ZOOM_FACTOR}px -${ly * ZOOM_FACTOR}px`;

      // Update floating preview position (percentage of image)
      const pxPct = (x / rect.width)  * 100;
      const pyPct = (y / rect.height) * 100;
      zoomPrevImg.style.objectPosition = `${pxPct}% ${pyPct}%`;
      zoomPrevImg.style.transform = `scale(${ZOOM_FACTOR})`;
      zoomPrevImg.style.transformOrigin = `${pxPct}% ${pyPct}%`;
    }

    slide.addEventListener('mouseenter', () => {
      // Only activate if this slide is visible (current)
      if (parseInt(slide.dataset.index, 10) !== currentIndex) return;
      zoomPrevImg.src = img.src;
      zoomPrevImg.alt = img.alt;
      zoomPreview.classList.add('active');
    });

    slide.addEventListener('mousemove', (e) => {
      if (parseInt(slide.dataset.index, 10) !== currentIndex) return;
      onMouseMove(e);
    });

    slide.addEventListener('mouseleave', () => {
      zoomPreview.classList.remove('active');
    });
  });

  // Initialise
  goTo(0);
})();


/* ==========================================================
   FAQ ACCORDION
   ========================================================== */
(function initFAQ() {
  const triggers = document.querySelectorAll('.faq-item__trigger');
  triggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const expanded  = trigger.getAttribute('aria-expanded') === 'true';
      const bodyId    = trigger.getAttribute('aria-controls');
      const body      = document.getElementById(bodyId);
      if (!body) return;

      // Collapse all
      triggers.forEach((t) => {
        t.setAttribute('aria-expanded', 'false');
        const b = document.getElementById(t.getAttribute('aria-controls'));
        if (b) b.hidden = true;
      });

      // Toggle clicked
      if (!expanded) {
        trigger.setAttribute('aria-expanded', 'true');
        body.hidden = false;
      }
    });
  });
})();


/* ==========================================================
   APPLICATIONS CAROUSEL (horizontal scroll)
   ========================================================== */
(function initAppCarousel() {
  const carousel = document.getElementById('appCarousel');
  const prevBtn  = document.getElementById('appPrev');
  const nextBtn  = document.getElementById('appNext');
  if (!carousel || !prevBtn || !nextBtn) return;

  const CARD_W   = 260 + 16; // card width + gap
  let offset = 0;

  function getMaxOffset() {
    const cards = carousel.querySelectorAll('.app-card');
    const visibleW = carousel.parentElement.offsetWidth;
    return Math.max(0, cards.length * CARD_W - visibleW - 16);
  }

  prevBtn.addEventListener('click', () => {
    offset = Math.max(0, offset - CARD_W * 2);
    carousel.style.transform = `translateX(-${offset}px)`;
  });
  nextBtn.addEventListener('click', () => {
    offset = Math.min(getMaxOffset(), offset + CARD_W * 2);
    carousel.style.transform = `translateX(-${offset}px)`;
  });

  // Touch support
  let startX = 0;
  carousel.addEventListener('touchstart', (e) => {
    startX = e.touches[0].clientX;
  }, { passive: true });
  carousel.addEventListener('touchend', (e) => {
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) nextBtn.click();
      else prevBtn.click();
    }
  });
})();


/* ==========================================================
   PROCESS TABS
   ========================================================== */
(function initProcessTabs() {
  const tabs = document.querySelectorAll('.process-tab');
  if (!tabs.length) return;

  const stageData = [
    {
      title: 'High-Grade Raw Material Selection',
      desc:  'Vacuum sizing tanks ensure precise outer diameter while internal pressure maintains perfect roundness and wall thickness uniformity.',
      features: ['PE100 grade material', 'Optimal molecular weight distribution'],
    },
    {
      title: 'Precision Extrusion Process',
      desc:  'Our advanced twin-screw extruders melt and homogenize the PE100 compound at precise temperatures to deliver consistent melt flow.',
      features: ['Consistent melt temperature', 'Uniform wall thickness'],
    },
    {
      title: 'Controlled Cooling System',
      desc:  'Pipes pass through water-cooled troughs with precise temperature gradients ensuring dimensional stability and optimal material properties.',
      features: ['Water cooling troughs', 'Temperature-controlled environment'],
    },
    {
      title: 'Vacuum Sizing & Calibration',
      desc:  'Vacuum sizing sleeves maintain exact outer diameter to ±0.1mm tolerance, ensuring compliance with international standards.',
      features: ['±0.1mm OD tolerance', 'ISO 4427 compliant'],
    },
    {
      title: 'Rigorous Quality Control',
      desc:  'Every pipe undergoes hydrostatic pressure testing, dimensional checks, and visual inspection before leaving our facility.',
      features: ['100% hydrostatic testing', 'Third-party certification'],
    },
    {
      title: 'Laser Marking & Identification',
      desc:  'High-precision laser marking ensures permanent, clear identification including size, pressure rating, batch number, and certifications.',
      features: ['Permanent laser marking', 'Full traceability'],
    },
    {
      title: 'Precision Cutting to Length',
      desc:  'CNC-controlled cutting ensures precise pipe lengths with square, burr-free ends ready for immediate installation or fusion welding.',
      features: ['CNC controlled cutting', 'Square cut ends'],
    },
    {
      title: 'Protective Packaging',
      desc:  'Pipes are carefully packaged with end caps, protective wrapping, and bundle strapping to prevent damage during transit.',
      features: ['End cap protection', 'Bundle strapping'],
    },
  ];

  const titleEl    = document.getElementById('processTitle');
  const descEl     = document.getElementById('processDesc');
  const featuresEl = document.getElementById('processFeatures');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const stage = parseInt(tab.dataset.stage, 10);
      const data  = stageData[stage] || stageData[0];

      // Update active tab
      tabs.forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');

      // Update content
      if (titleEl)    titleEl.textContent = data.title;
      if (descEl)     descEl.textContent  = data.desc;
      if (featuresEl) {
        featuresEl.innerHTML = data.features.map((f) =>
          `<li>
            <svg width="16" height="16" viewBox="0 0 16 16">
              <circle cx="8" cy="8" r="7" fill="#1a3a6b"/>
              <path d="M5 8l2 2 4-4" stroke="white" stroke-width="1.5" fill="none" stroke-linecap="round"/>
            </svg>
            ${f}
          </li>`
        ).join('');
      }
    });
  });
})();
/* ==========================================================
   TESTIMONIALS CAROUSEL
   ========================================================== */
(function initTestimonialsCarousel() {
  const track    = document.getElementById('testimonialsTrack');
  const prevBtn  = document.getElementById('testimonialPrev');
  const nextBtn  = document.getElementById('testimonialNext');
  const dotsWrap = document.getElementById('testimonialDots');
  if (!track || !prevBtn || !nextBtn) return;

  const cards = track.querySelectorAll('.testimonial-card');
  let current = 0;
  let autoplayTimer;

  /* How many cards visible depends on viewport */
  function getVisible() {
    if (window.innerWidth <= 640)  return 1;
    if (window.innerWidth <= 1024) return 3;
    return 4;
  }

  function totalSlides() {
    return Math.ceil(cards.length / getVisible());
  }

  /* Build dots */
  function buildDots() {
    dotsWrap.innerHTML = '';
    for (let i = 0; i < totalSlides(); i++) {
      const dot = document.createElement('button');
      dot.className = 'testimonials-dot' + (i === current ? ' active' : '');
      dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
      dot.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(dot);
    }
  }

  function updateDots() {
    dotsWrap.querySelectorAll('.testimonials-dot').forEach((d, i) => {
      d.classList.toggle('active', i === current);
    });
  }

  function goTo(index) {
    const total = totalSlides();
    current = ((index % total) + total) % total;

    /* Calculate card width including gap */
    const cardW  = cards[0].offsetWidth + 20; /* 20 = gap */
    const offset = current * getVisible() * cardW;
    track.style.transform = `translateX(-${offset}px)`;
    updateDots();
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  prevBtn.addEventListener('click', () => { resetAutoplay(); prev(); });
  nextBtn.addEventListener('click', () => { resetAutoplay(); next(); });

  /* Autoplay */
  function startAutoplay() {
    autoplayTimer = setInterval(next, 4000);
  }
  function resetAutoplay() {
    clearInterval(autoplayTimer);
    startAutoplay();
  }

  /* Touch support */
  let startX = 0;
  track.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', (e) => {
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      resetAutoplay();
      diff > 0 ? next() : prev();
    }
  });

  /* Pause on hover */
  track.addEventListener('mouseenter', () => clearInterval(autoplayTimer));
  track.addEventListener('mouseleave', startAutoplay);

  /* Rebuild on resize */
  window.addEventListener('resize', () => { buildDots(); goTo(0); });

  /* Init */
  buildDots();
  goTo(0);
  startAutoplay();
})();

/* ==========================================================
   SMOOTH SCROLL for anchor links
   ========================================================== */
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (e) => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});


/* ==========================================================
   FORM SUBMIT PREVENTION (demo only)
   ========================================================== */
document.querySelectorAll('.contact-form button, .catalogue-cta__form button').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    // Visual feedback
    const original = btn.textContent;
    btn.textContent = '✓ Submitted!';
    btn.style.background = '#16a34a';
    setTimeout(() => {
      btn.textContent = original;
      btn.style.background = '';
    }, 2000);
  });
});