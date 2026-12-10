/* =========================================================
   TRIPURA CONVENTION — MASTER SCRIPT
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ==========================================================
     SHATTER-TO-ASSEMBLE LOGO PRELOADER
     – tripura-logo.webp sliced into a 20×20 grid (400 tiny tiles)
     – Each tile scattered in 3-D space, then converges inward
       toward the center (outer edge tiles fly in first so the
       logo "assembles" from the perimeter inward).
     – Background: assets/images/logo-bg.webp (CSS).
     ========================================================== */
  /* ==========================================================
     LOGO MP4 VIDEO PRELOADER
     – Plays assets/images/logo.mp4 (7.25s) full screen on site launch.
     – Waits until the full logo is completely formed (video ended event).
     – Clicking or tapping the screen at any point will skip the preloader.
     – Permanently muted for instant hardware decoding.
     ========================================================== */
  (function initVideoPreloader() {
    const preloader = document.getElementById('preloader');
    const video     = document.getElementById('preloaderVideo');
    if (!preloader || !video) return;

    document.body.classList.add('preloader-active');

    let isHidden = false;
    function hidePreloader() {
      if (isHidden) return;
      isHidden = true;
      preloader.classList.add('hide');
      document.body.classList.remove('preloader-active');
      setTimeout(() => {
        preloader.style.display = 'none';
      }, 600);
    }

    // Allow user to click or tap the screen at any time to skip the preloader
    preloader.addEventListener('click', hidePreloader);
    preloader.addEventListener('touchstart', hidePreloader, { passive: true });

    // Wait until the logo is 100% fully formed before fading out
    video.addEventListener('ended', () => {
      // Hold the completed formed logo for 600ms so the user sees it in full before reveal
      setTimeout(hidePreloader, 600);
    });

    // If an error loading the video occurs, ensure site remains accessible
    video.addEventListener('error', hidePreloader);

    // Permanently ensure video is muted for instant hardware decode
    video.defaultMuted = true;
    video.muted = true;

    // Start video playback cleanly
    const startPlay = () => {
      const p = video.play();
      if (p !== undefined) {
        p.catch(() => {
          // If browser policy blocks autoplay, wait for first user touch/click
          preloader.addEventListener('click', hidePreloader, { once: true });
        });
      }
    };

    if (video.readyState >= 2) {
      startPlay();
    } else {
      video.addEventListener('canplay', startPlay, { once: true });
    }

    // Generous failsafe (15s) only in case video network load hangs indefinitely
    setTimeout(hidePreloader, 15000);
  })();

  /* ==========================================================
     OLD FRAME SEQUENCE LOGO PRELOADER (COMMENTED OUT)
  (function initLogoPreloader() {
    const preloader = document.getElementById('preloader');
    const stage     = document.getElementById('logoReveal');
    if (!preloader || !stage) return;
    // ...
  })();
     ========================================================== */

  /* ---------- About Section 3D MP4 Video (Auto-looping natively via HTML5 Video) ---------- */

  /* ---------- Scroll progress bar ---------- */
  const progressBar = document.getElementById('scroll-progress');
  function updateProgress() {
    const h = document.documentElement;
    const scrolled = (h.scrollTop) / (h.scrollHeight - h.clientHeight) * 100;
    if (progressBar) progressBar.style.width = scrolled + '%';
  }
  document.addEventListener('scroll', updateProgress);

  /* ---------- Sticky header ---------- */
  const header = document.getElementById('siteHeader');
  function handleHeaderScroll() {
    if (!header) return;
    if (window.scrollY > 60) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  }
  document.addEventListener('scroll', handleHeaderScroll);
  handleHeaderScroll();

  /* ---------- About Section: 3D model tilt (mouse + gyroscope) ---------- */
  const about3dScene = document.getElementById('about3dScene');
  const about3dCard  = document.getElementById('about3dCard');
  const about3dGlare = document.getElementById('about3dGlare');

  const MAX_TILT  = 18;   // max degrees of tilt
  const GLARE_MAX = 0.35; // max glare opacity

  function applyTilt(rx, ry, glareX, glareY) {
    if (!about3dCard) return;
    about3dCard.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
    if (about3dGlare) {
      about3dGlare.style.background =
        `radial-gradient(circle at ${glareX}% ${glareY}%,
          rgba(255,255,255,${GLARE_MAX}) 0%, transparent 65%)`;
    }
  }

  if (about3dScene && about3dCard) {
    // ---- Desktop: mouse move inside the scene ----
    about3dScene.addEventListener('mousemove', (e) => {
      about3dCard.classList.add('js-tilt');
      const rect = about3dScene.getBoundingClientRect();
      const cx = rect.left + rect.width  / 2;
      const cy = rect.top  + rect.height / 2;
      const dx = (e.clientX - cx) / (rect.width  / 2);  // -1 → 1
      const dy = (e.clientY - cy) / (rect.height / 2);  // -1 → 1
      const ry =  dx * MAX_TILT;
      const rx = -dy * MAX_TILT;
      const glareX = ((e.clientX - rect.left) / rect.width  * 100).toFixed(1);
      const glareY = ((e.clientY - rect.top)  / rect.height * 100).toFixed(1);
      applyTilt(rx, ry, glareX, glareY);
    });

    about3dScene.addEventListener('mouseleave', () => {
      // smoothly return to neutral then hand back to CSS animation
      about3dCard.style.transition = 'transform .6s ease, box-shadow .4s ease';
      applyTilt(0, 0, 30, 30);
      setTimeout(() => {
        about3dCard.classList.remove('js-tilt');
        about3dCard.style.transition = '';
      }, 650);
    });

    // ---- Mobile: device gyroscope ----
    if (typeof DeviceOrientationEvent !== 'undefined') {
      const requestGyro = () => {
        if (typeof DeviceOrientationEvent.requestPermission === 'function') {
          // iOS 13+ needs explicit permission
          DeviceOrientationEvent.requestPermission().then(state => {
            if (state === 'granted') attachGyro();
          }).catch(() => {});
        } else {
          attachGyro();
        }
      };

      function attachGyro() {
        let baseGamma = null, baseBeta = null;
        window.addEventListener('deviceorientation', (e) => {
          if (baseGamma === null) { baseGamma = e.gamma; baseBeta = e.beta; }
          const dg = Math.max(-MAX_TILT, Math.min(MAX_TILT, (e.gamma - baseGamma)));
          const db = Math.max(-MAX_TILT, Math.min(MAX_TILT, (e.beta  - baseBeta )));
          about3dCard.classList.add('js-tilt');
          applyTilt(-db * .6, dg * .6, 50 + dg * 2, 50 - db * 2);
        }, { passive:true });
      }

      // Attach on first touch (avoids needing a button click for Android)
      window.addEventListener('touchstart', requestGyro, { once:true });
    }
  }

  /* ---------- Mobile menu ---------- */
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  const navClose = document.getElementById('navClose');

  function openMobileMenu() {
    if (navLinks) navLinks.classList.add('open');
    if (hamburger) hamburger.classList.add('active');
    document.body.classList.add('mobile-menu-open');
  }
  function closeMobileMenu() {
    if (navLinks) navLinks.classList.remove('open');
    if (hamburger) hamburger.classList.remove('active');
    document.body.classList.remove('mobile-menu-open');
  }

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      const isOpen = navLinks.classList.contains('open');
      isOpen ? closeMobileMenu() : openMobileMenu();
    });
    if (navClose) navClose.addEventListener('click', closeMobileMenu);
    navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMobileMenu));
    // tapping the dimmed backdrop outside the panel also closes it
    document.addEventListener('click', (e) => {
      if (!navLinks.classList.contains('open')) return;
      if (navLinks.contains(e.target) || e.target === hamburger || hamburger.contains(e.target)) return;
      closeMobileMenu();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMobileMenu();
    });
  }

  /* ---------- Back to top ---------- */
  const backToTop = document.getElementById('backToTop');
  if (backToTop) {
    document.addEventListener('scroll', () => {
      if (window.scrollY > 500) backToTop.classList.add('show');
      else backToTop.classList.remove('show');
    });
    backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* ---------- Button ripple ---------- */
  document.querySelectorAll('[data-ripple], .btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
      const rect = this.getBoundingClientRect();
      const circle = document.createElement('span');
      circle.className = 'ripple';
      circle.style.left = (e.clientX - rect.left) + 'px';
      circle.style.top = (e.clientY - rect.top) + 'px';
      this.appendChild(circle);
      setTimeout(() => circle.remove(), 650);
    });
  });

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll('[data-reveal]');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach(el => revealObserver.observe(el));


  /* =========================================================
     HERO SHOWCASE SLIDER — Vanishing Dissolve Transitions & Quotes
     ========================================================= */
  (function initHeroSlider() {
    const wrapper   = document.getElementById('heroSlidesWrapper');
    if (!wrapper) return;

    const slides    = wrapper.querySelectorAll('.hero-slide');
    const heroPrev  = document.getElementById('heroPrev');
    const heroNext  = document.getElementById('heroNext');
    const heroDots  = document.getElementById('heroDots');

    if (!slides.length) return;

    let currentSlide = 0;
    let isTransitioning = false;
    let autoTimer = null;
    let touchStartX = 0;

    /* Build dots */
    if (heroDots) {
      heroDots.innerHTML = '';
      slides.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.className = 'hero-dot' + (i === 0 ? ' active' : '');
        dot.setAttribute('aria-label', 'Go to slide ' + (i + 1));
        dot.addEventListener('click', () => {
          if (currentSlide !== i) {
            pauseAuto();
            goToSlide(i);
            startAuto();
          }
        });
        heroDots.appendChild(dot);
      });
    }

    function goToSlide(nextIndex) {
      if (isTransitioning || nextIndex === currentSlide) return;
      isTransitioning = true;

      const outgoing = slides[currentSlide];
      const incoming = slides[nextIndex];
      const dots = heroDots ? heroDots.querySelectorAll('.hero-dot') : [];

      /* Update dot indicators */
      if (dots[currentSlide]) dots[currentSlide].classList.remove('active');
      if (dots[nextIndex]) dots[nextIndex].classList.add('active');

      /* Trigger blur-out dissolve animation on outgoing slide */
      outgoing.classList.remove('active');
      outgoing.classList.add('blur-out');

      /* Activate incoming slide with blur-in dissolve */
      incoming.classList.add('active');

      setTimeout(() => {
        outgoing.classList.remove('blur-out');
        currentSlide = nextIndex;
        isTransitioning = false;
      }, 1300);
    }

    function nextSlide() {
      const target = (currentSlide + 1) % slides.length;
      goToSlide(target, 'next');
    }

    function prevSlide() {
      const target = (currentSlide - 1 + slides.length) % slides.length;
      goToSlide(target, 'prev');
    }

    function startAuto() {
      clearInterval(autoTimer);
      autoTimer = setInterval(nextSlide, 4800);
    }

    function pauseAuto() {
      clearInterval(autoTimer);
    }

    /* Event listeners for prev/next buttons */
    if (heroPrev) heroPrev.addEventListener('click', () => { pauseAuto(); prevSlide(); startAuto(); });
    if (heroNext) heroNext.addEventListener('click', () => { pauseAuto(); nextSlide(); startAuto(); });

    /* Pause on hover & touch swipe support */
    const heroSection = document.getElementById('home');
    let touchStartY = 0;
    if (heroSection) {
      heroSection.addEventListener('mouseenter', pauseAuto);
      heroSection.addEventListener('mouseleave', startAuto);

      heroSection.addEventListener('touchstart', (e) => {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      }, { passive: true });

      heroSection.addEventListener('touchend', (e) => {
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;

        // Support vertical or horizontal swipe gestures
        if (Math.abs(dy) > 40 || Math.abs(dx) > 40) {
          pauseAuto();
          if (Math.abs(dy) >= Math.abs(dx)) {
            if (dy < 0) nextSlide();
            else prevSlide();
          } else {
            if (dx < 0) nextSlide();
            else prevSlide();
          }
          startAuto();
        }
      }, { passive: true });
    }

    /* Keyboard navigation (Up/Down or Left/Right) */
    document.addEventListener('keydown', (e) => {
      if (!heroSection) return;
      const rect = heroSection.getBoundingClientRect();
      if (rect.top <= 0 && rect.bottom >= 0) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { pauseAuto(); nextSlide(); startAuto(); }
        if (e.key === 'ArrowUp' || e.key === 'ArrowLeft')  { pauseAuto(); prevSlide(); startAuto(); }
      }
    });

    startAuto();
  })();

  /* ---------- Animated counters ---------- */
  const counters = document.querySelectorAll('.stat-num');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(c => counterObserver.observe(c));

  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-count'), 10);
    if (isNaN(target)) return;
    const duration = 1600;
    const startTime = performance.now();
    function tick(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const labelEl = el.parentElement ? el.parentElement.querySelector('.stat-label') : null;
      const isPct = labelEl && labelEl.textContent.includes('%');
      el.textContent = Math.floor(eased * target) + (target >= 100 && progress < 1 ? '' : (progress === 1 ? (isPct ? '%+' : '+') : ''));
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = target + (target === 99 ? '%' : '+');
    }
    requestAnimationFrame(tick);
  }

  /* ---------- Plan Your Event data ---------- */
  const eventTypes = [
    { name: 'Weddings', img: 'https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=1600', quote: 'Sacred unions composed in resplendent grandeur — every ritual elevated to royal ceremony.' },
    { name: 'Reception', img: 'assets/images/Reception.webp', quote: 'An evening of elegance, laughter and gold-lit toasts to new beginnings.' },
    { name: 'Birthday', img: 'assets/images/birthday-setup.webp', quote: 'Playful, personal and beautifully staged — birthdays made unforgettable.' },
    { name: 'Corporate Event', img: 'https://images.unsplash.com/photo-1560523160-754a9e25c68f?q=80&w=1600', quote: 'Where business meets brilliance, in a setting built for impact.' },
    { name: 'Haldi', img: 'assets/images/haldi-1.webp', quote: 'Turmeric, tradition and golden joy — rituals wrapped in warmth.' },
    { name: 'Engagement', img: 'assets/images/Engagement.webp', quote: 'The promise of forever, framed in candlelight and quiet elegance.' },
    { name: 'Baby Shower', img: 'assets/images/baby-shower.webp', quote: 'A tender celebration of new life, styled with soft grace.' },
    { name: 'Cultural Events', img: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?q=80&w=1600', quote: 'Heritage and artistry, staged with pride and colour.' }
  ];

  const planEventList = document.getElementById('planEventList');
  const planShowcaseImg = document.getElementById('planShowcaseImg');
  const planShowcaseTitle = document.getElementById('planShowcaseTitle');
  const planShowcaseQuote = document.getElementById('planShowcaseQuote');
  const planShowcaseBookBtn = document.getElementById('planShowcaseBookBtn');
  const planShowcaseImageWrap = document.getElementById('planShowcaseImage');

  function setShowcase(evt) {
    if (!planShowcaseImg || !planShowcaseImageWrap) return;
    planShowcaseImageWrap.classList.add('fading');
    setTimeout(() => {
      planShowcaseImg.src = evt.img;
      planShowcaseImg.alt = evt.name + ' celebration at Tripura Convention';
      if (planShowcaseTitle) planShowcaseTitle.textContent = evt.name;
      if (planShowcaseQuote) planShowcaseQuote.textContent = evt.quote;
      if (planShowcaseBookBtn) planShowcaseBookBtn.setAttribute('data-event', evt.name);
      planShowcaseImageWrap.classList.remove('fading');
    }, 220);
  }

  if (planEventList) {
    let planIndex = 0;
    let planAutoTimer = null;
    let planPaused = false;
    let planResumeTimeout = null;

    function activateEvent(i, evt) {
      planIndex = i;
      planEventList.querySelectorAll('li').forEach(el => el.classList.remove('active'));
      const li = planEventList.children[i];
      if (li) li.classList.add('active');
      setShowcase(evt);
    }

    function pausePlanAutoRotate() {
      planPaused = true;
      clearTimeout(planResumeTimeout);
      planResumeTimeout = setTimeout(() => { planPaused = false; }, 2500);
    }

    eventTypes.forEach((evt, i) => {
      const li = document.createElement('li');
      li.textContent = evt.name;
      li.setAttribute('data-event', evt.name);
      if (i === 0) li.classList.add('active');

      // Desktop: hover switches the showcase
      li.addEventListener('mouseenter', () => { activateEvent(i, evt); pausePlanAutoRotate(); });
      // Mobile/touch: tap switches the showcase (hover never fires on touch devices)
      li.addEventListener('click', () => { activateEvent(i, evt); pausePlanAutoRotate(); });

      planEventList.appendChild(li);
    });
    // set initial showcase content
    setShowcase(eventTypes[0]);

    // Auto-rotate through events (mirrors the lawn/hall quote carousels) so the
    // showcase keeps cycling even on touch devices with no hover interaction.
    planAutoTimer = setInterval(() => {
      if (planPaused) return;
      const next = (planIndex + 1) % eventTypes.length;
      activateEvent(next, eventTypes[next]);
    }, 3800);
  }

  /* ---------- Venue Selection Modal ---------- */
  const modal = document.getElementById('venueModal');
  const modalEventName = document.getElementById('modalEventName');
  const modalClose = document.getElementById('modalClose');
  const continueBtn = document.getElementById('continueBtn');
  const lawnOption = document.getElementById('lawnOption');
  const hallOption = document.getElementById('hallOption');
  let selectedVenue = null;
  let selectedEvent = null;

  function openVenueModal(eventName) {
    if (!modal) return;
    selectedEvent = eventName;
    if (modalEventName) modalEventName.textContent = eventName;
    selectedVenue = null;
    if (continueBtn) continueBtn.disabled = true;
    if (lawnOption) {
      lawnOption.classList.remove('selected');
      const input = lawnOption.querySelector('input');
      if (input) input.checked = false;
    }
    if (hallOption) {
      hallOption.classList.remove('selected');
      const input = hallOption.querySelector('input');
      if (input) input.checked = false;
    }
    modal.classList.add('show');
  }

  function selectVenue(option, value) {
    if (lawnOption) lawnOption.classList.remove('selected');
    if (hallOption) hallOption.classList.remove('selected');
    if (option) {
      option.classList.add('selected');
      const input = option.querySelector('input');
      if (input) input.checked = true;
    }
    selectedVenue = value;
    if (continueBtn) continueBtn.disabled = false;
  }

  if (lawnOption) lawnOption.addEventListener('click', () => selectVenue(lawnOption, 'lawn'));
  if (hallOption) hallOption.addEventListener('click', () => selectVenue(hallOption, 'hall'));

  if (planShowcaseBookBtn) {
    planShowcaseBookBtn.addEventListener('click', () => openVenueModal(planShowcaseBookBtn.getAttribute('data-event')));
  }

  if (modalClose) modalClose.addEventListener('click', () => modal.classList.remove('show'));
  if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('show'); });

  const lawnSection = document.getElementById('lawnSection');
  const hallSection = document.getElementById('hallSection');
  const gallerySection = document.getElementById('gallerySection');
  const allVenueSections = [lawnSection, hallSection, gallerySection];

  function showVenueSection(target) {
    allVenueSections.forEach(sec => sec && sec.classList.remove('active'));
    if (target) {
      target.classList.add('active');
      document.body.classList.add('venue-view');
      target.querySelectorAll('[data-reveal]').forEach(el => { el.classList.add('in-view'); });
      window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
    } else {
      document.body.classList.remove('venue-view');
    }
  }

  const viewFullGalleryBtn = document.getElementById('viewFullGalleryBtn');
  if (viewFullGalleryBtn) {
    viewFullGalleryBtn.addEventListener('click', () => showVenueSection(gallerySection));
  }

  /* ---------- Gallery: Hall / Office tabs (preview + full gallery, independent) ---------- */
  const galleryData = {
    hall: [
      { name: 'Aerial View', img: 'assets/images/3d/night-view.webp' },
      { name: 'Main Hall', img: 'assets/images/3d/main-hall.webp' },
      { name: 'Guest Arrival', img: 'assets/images/guest-arrival.webp' },
      { name: 'Banquet Floor', img: 'assets/images/3d/banquet-floor.webp' }
    ],
    office: [
      { name: 'Reception Desk', img: 'assets/images/3d/office-desk.webp' },
      { name: 'Meeting Room', img: 'assets/images/3d/meeting-room.webp' },
      { name: 'Workspace', img: 'assets/images/3d/office-space.webp' },
      { name: 'Conference Hall', img: 'assets/images/3d/conference-hall.webp' }
    ]
  };

  // the full gallery shows a larger set per category
  const galleryDataFull = {
    hall: [
      { name: 'Aerial View', img: 'assets/images/3d/night-view.webp' },
      { name: 'Main Hall', img: 'assets/images/3d/main-hall.webp' },
      { name: 'Guest Arrival', img: 'assets/images/guest-arrival.webp' },
      { name: 'Banquet Floor', img: 'assets/images/3d/banquet-floor.webp' },
      { name: 'Wedding Stage', img: 'assets/images/wedding-stage1.webp' },
      { name: 'Reception Setup', img: 'assets/images/reception-setup.webp' },
      { name: 'Haldi Corner', img: 'assets/images/Haldi-Lawn.webp' },
      { name: 'Birthday Setup', img: 'assets/images/birthday-setup.webp' }
    ],
    office: [
      { name: 'Reception Desk', img: 'assets/images/3d/office-desk.webp' },
      { name: 'Meeting Room', img: 'assets/images/3d/meeting-room.webp' },
      { name: 'Workspace', img: 'assets/images/3d/office-space.webp' },
      { name: 'Conference Hall', img: 'assets/images/3d/conference-hall.webp' },
      { name: 'Lounge Area', img: 'assets/images/3d/office-space.webp' },
      { name: 'Management Office', img: 'assets/images/3d/md-office.webp' },
      { name: 'Luxury Rooms', img: 'assets/images/3d/rooms.webp' }
    ]
  };

  function setupGalleryToggle(tabsContainerId, gridId, dataset) {
    const tabsContainer = document.getElementById(tabsContainerId);
    const grid = document.getElementById(gridId);
    if (!tabsContainer || !grid) return;
    const tabs = tabsContainer.querySelectorAll('.gallery-tab');

    function render(tab) {
      if (!dataset || !dataset[tab]) return;
      grid.innerHTML = dataset[tab].map(item => `
        <div class="gallery-grid-item" data-lightbox-img="${item.img}">
          <img src="${item.img}" alt="${item.name} at Tripura Convention" loading="lazy">
          <div class="gallery-grid-item-overlay">
            <h4>${item.name}</h4>
            <span>View</span>
          </div>
        </div>
      `).join('');
    }

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        render(tab.getAttribute('data-tab'));
      });
    });

    render('hall');
  }

  setupGalleryToggle('galleryTabsPreview', 'galleryGrid', galleryData);
  setupGalleryToggle('galleryTabsFull', 'galleryGridFull', galleryDataFull);

  /* ---------- Range slider track fill (guest count sliders) ---------- */
  document.querySelectorAll('input[type="range"]').forEach(range => {
    const updateFill = () => {
      const min = +range.min || 0, max = +range.max || 100, val = +range.value;
      const pct = ((val - min) / (max - min)) * 100;
      range.style.background = `linear-gradient(90deg, var(--color-gold) 0%, var(--color-gold) ${pct}%, #e2e2e2 ${pct}%, #e2e2e2 100%)`;
      const valSpan = document.getElementById(range.id + 'Value');
      if (valSpan) valSpan.textContent = val;
    };
    range.addEventListener('input', updateFill);
    updateFill();
  });
  const lightboxOverlay = document.getElementById('lightboxOverlay');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');

  function openLightbox(src) {
    if (!lightboxOverlay || !lightboxImg || !src) return;
    lightboxImg.src = src;
    lightboxOverlay.classList.add('show');
    document.body.classList.add('mobile-menu-open'); // reuse the "lock scroll" utility class
  }
  function closeLightbox() {
    if (!lightboxOverlay) return;
    lightboxOverlay.classList.remove('show');
    document.body.classList.remove('mobile-menu-open');
  }
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-lightbox-img]');
    if (trigger) openLightbox(trigger.getAttribute('data-lightbox-img'));
  });
  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxOverlay) {
    lightboxOverlay.addEventListener('click', (e) => { if (e.target === lightboxOverlay) closeLightbox(); });
  }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(); });

  if (continueBtn) {
    continueBtn.addEventListener('click', () => {
      if (!selectedVenue) return;
      modal.classList.remove('show');

      if (selectedVenue === 'lawn') {
        const field = document.getElementById('lawnEventType');
        if (field && selectedEvent) field.value = selectedEvent;
        showVenueSection(lawnSection);
      } else {
        const field = document.getElementById('hallEventType');
        if (field && selectedEvent) field.value = selectedEvent;
        showVenueSection(hallSection);
      }
    });
  }

  // "Back to Home" links inside the venue sections
  document.querySelectorAll('[data-back-home]').forEach(btn => {
    btn.addEventListener('click', () => {
      showVenueSection(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  // Header / footer nav links pointing to in-page anchors (#home, #about, #gallery, etc.)
  // must first exit venue view (which hides #mainSections) before scrolling,
  // otherwise the browser tries to scroll to a hidden element and nothing happens.
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    const href = link.getAttribute('href');
    if (!href || href === '#') return;
    const targetId = href.slice(1);
    const targetEl = document.getElementById(targetId);
    if (!targetEl) return; // not an in-page anchor we control, let default behavior happen

    link.addEventListener('click', (e) => {
      e.preventDefault();

      const wasVenueView = document.body.classList.contains('venue-view');
      if (wasVenueView) showVenueSection(null);

      // close mobile menu if open
      if (navLinks) closeMobileMenu();

      // wait a tick for #mainSections to become visible again before measuring/scrolling
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      });
    });
  });
  // Footer/other links that should open a venue section directly
document.querySelectorAll('[data-show-venue]').forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const venue = link.getAttribute('data-show-venue');
    showVenueSection(venue === 'lawn' ? lawnSection : hallSection);
  });
});

  /* =========================================================
     ABOUT SECTION — Real 3D Turntable built from 300 frames
     Drag horizontally or auto-idle-rotate. Canvas renders
     with depth shadow + edge highlight for a premium 3D feel.
     ========================================================= */
  (function initAboutFrameViewer() {
    const canvas = document.getElementById('aboutAnimCanvas');
    const wrap   = document.getElementById('about3dWrap');
    if (!canvas || !wrap) return;

    const FRAME_COUNT  = 300;
    const FRAME_PREFIX = 'assets/images/about-frames/frame_000';
    const FRAME_PAD    = 3;   // ezgif-frame-001.webp … ezgif-frame-300.webp
    const FRAME_EXT    = '.webp';
    const STEP_MS      = 55;  // auto-rotate interval (~18fps feels smooth with real photos)
    const DRAG_PX_PER_FRAME = 4; // px of drag to advance one frame

    const ctx = canvas.getContext('2d');
    let dpr = window.devicePixelRatio || 1;
    const frames = [];
    let firstFrameReady = false;
    let currentFrame = 0;

    function frameSrc(i) {
      return `${FRAME_PREFIX}${String(i).padStart(FRAME_PAD, '0')}${FRAME_EXT}`;
    }

    // Pre-load all 300 frames
    for (let i = 1; i <= FRAME_COUNT; i++) {
      const img = new Image();
      img.src = frameSrc(i);
      if (i === 1) {
        img.onload = () => {
          firstFrameReady = true;
          resizeCanvas();
          render();
          canvas.classList.add('loaded');
        };
      }
      frames.push(img);
    }

    function resizeCanvas() {
      dpr = window.devicePixelRatio || 1;
      const first = frames[0];
      const aspect = (first && first.naturalWidth) ? (first.naturalHeight / first.naturalWidth) : 0.72;
      const cssW = wrap.clientWidth || 540;
      const cssH = Math.round(cssW * aspect);
      if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
        canvas.width  = Math.round(cssW * dpr);
        canvas.height = Math.round(cssH * dpr);
        canvas.style.width  = cssW + 'px';
        canvas.style.height = cssH + 'px';
      }
    }

    function render() {
      const img = frames[currentFrame];
      if (!img || !img.complete || !img.naturalWidth) return;

      const CW = canvas.width;
      const CH = canvas.height;
      const cssW = CW / dpr;
      const cssH = CH / dpr;

      ctx.save();
      ctx.clearRect(0, 0, CW, CH);
      ctx.scale(dpr, dpr);

      // --- 1. Cover-fit draw ---
      const imgAspect = img.naturalWidth / img.naturalHeight;
      const boxAspect = cssW / cssH;
      let dw, dh, dx, dy;
      if (imgAspect > boxAspect) {
        dh = cssH; dw = dh * imgAspect; dx = (cssW - dw) / 2; dy = 0;
      } else {
        dw = cssW; dh = dw / imgAspect; dx = 0; dy = (cssH - dh) / 2;
      }
      ctx.drawImage(img, dx, dy, dw, dh);

      // --- 2. Right-edge 3D depth shadow (simulates Z-depth) ---
      const shadowGrad = ctx.createLinearGradient(cssW * 0.7, 0, cssW, 0);
      shadowGrad.addColorStop(0, 'rgba(0,0,0,0)');
      shadowGrad.addColorStop(1, 'rgba(0,0,0,0.28)');
      ctx.fillStyle = shadowGrad;
      ctx.fillRect(0, 0, cssW, cssH);

      // --- 3. Left-edge light highlight (opposite depth) ---
      const lightGrad = ctx.createLinearGradient(0, 0, cssW * 0.22, 0);
      lightGrad.addColorStop(0, 'rgba(255,255,255,0.10)');
      lightGrad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = lightGrad;
      ctx.fillRect(0, 0, cssW, cssH);

      // --- 4. Subtle top vignette (premium feel) ---
      const topVig = ctx.createLinearGradient(0, 0, 0, cssH * 0.22);
      topVig.addColorStop(0, 'rgba(0,0,0,0.12)');
      topVig.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = topVig;
      ctx.fillRect(0, 0, cssW, cssH);

      ctx.restore();
    }

    const ro = new ResizeObserver(() => { resizeCanvas(); render(); });
    ro.observe(wrap);

    // ---- Drag-to-rotate (mouse + touch) ----
    let isDragging = false;
    let startX = 0, startFrame = 0;

    function setFrameFromDrag(dx) {
      const step = Math.round(dx / DRAG_PX_PER_FRAME);
      let idx = (startFrame + step + FRAME_COUNT) % FRAME_COUNT;
      if (idx !== currentFrame) { currentFrame = idx; render(); }
    }

    wrap.addEventListener('mousedown', (e) => {
      isDragging = true; startX = e.clientX; startFrame = currentFrame;
      wrap.classList.add('is-dragging');
      pauseAutoRotate();
    });
    window.addEventListener('mousemove', (e) => { if (isDragging) setFrameFromDrag(e.clientX - startX); });
    window.addEventListener('mouseup', () => {
      if (isDragging) { isDragging = false; wrap.classList.remove('is-dragging'); scheduleResumeAutoRotate(); }
    });

    wrap.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        isDragging = true; startX = e.touches[0].clientX; startFrame = currentFrame;
        pauseAutoRotate();
      }
    }, { passive: true });
    window.addEventListener('touchmove', (e) => {
      if (isDragging && e.touches.length === 1) setFrameFromDrag(e.touches[0].clientX - startX);
    }, { passive: true });
    window.addEventListener('touchend', () => {
      if (isDragging) { isDragging = false; scheduleResumeAutoRotate(); }
    });

    // ---- Idle auto-rotate ----
    let autoPaused = false;
    let resumeTimer = null;
    function pauseAutoRotate() { autoPaused = true; clearTimeout(resumeTimer); }
    function scheduleResumeAutoRotate() {
      clearTimeout(resumeTimer);
      resumeTimer = setTimeout(() => { autoPaused = false; }, 1600);
    }

    let lastStep = performance.now();
    function autoLoop(now) {
      requestAnimationFrame(autoLoop);
      if (!firstFrameReady || isDragging || autoPaused) { lastStep = now; return; }
      if (now - lastStep >= STEP_MS) {
        currentFrame = (currentFrame + 1) % FRAME_COUNT;
        render();
        lastStep = now;
      }
    }
    requestAnimationFrame(autoLoop);
  })();

  /* ---------- Testimonials (auto scroll, infinite loop) ---------- */

  const testimonialsData = [
    { name: 'Ravi & Sneha', city: 'Agartala', text: 'Tripura Convention made our wedding effortless. The hall looked breathtaking and the team handled everything with real care.' },
    { name: 'Priya Debbarma', city: 'Udaipur, Tripura', text: 'We hosted our company\'s annual meet here. Professional staff, great sound setup, and the food was outstanding.' },
    { name: 'Ankit Roy', city: 'Agartala', text: 'The open lawn was perfect for our haldi ceremony. Bright, spacious, and beautifully decorated.' },
    { name: 'Moushumi Das', city: 'Dharmanagar', text: 'From booking to the final event day, communication was smooth. Highly recommend for any celebration.' },
    { name: 'Suman Chakraborty', city: 'Agartala', text: 'Our son\'s birthday party felt like a five-star affair. The decoration team truly understood our vision.' },
    { name: 'Ritu & Arjun', city: 'Kailashahar', text: 'Best banquet in the region. The staff went above and beyond for our reception night.' }
  ];

  const testiTrack = document.getElementById('testiTrack');
  if (testiTrack) {
    const buildCard = (t) => `
      <div class="testi-card">
        <div class="testi-stars">★★★★★</div>
        <p class="testi-text">${t.text}</p>
        <div class="testi-person">
          <div class="testi-avatar">${t.name.charAt(0)}</div>
          <div>
            <div class="testi-name">${t.name}</div>
            <div class="testi-city">${t.city}</div>
          </div>
        </div>
      </div>`;
    // duplicate list for seamless marquee loop
    const doubled = [...testimonialsData, ...testimonialsData];
    testiTrack.innerHTML = doubled.map(buildCard).join('');
  }


  /* ---------- Popup booking modal — triggered by header "Book Now" button ---------- */
  const popupBookingModal = document.getElementById('popupBookingModal');
  const popupBookingClose = document.getElementById('popupBookingClose');
  const headerBookNowBtn  = document.getElementById('headerBookNowBtn');

  if (popupBookingModal) {
    const openPopup  = () => popupBookingModal.classList.add('show');
    const closePopup = () => popupBookingModal.classList.remove('show');

    /* Open when header "Book Now", mobile bar "Book Now", or trigger buttons are clicked */
    if (headerBookNowBtn) headerBookNowBtn.addEventListener('click', openPopup);
    const mobileBarBookBtn = document.getElementById('mobileBarBookBtn');
    if (mobileBarBookBtn) mobileBarBookBtn.addEventListener('click', openPopup);
    document.querySelectorAll('.trigger-booking-modal').forEach(btn => btn.addEventListener('click', openPopup));

    if (popupBookingClose) popupBookingClose.addEventListener('click', closePopup);
    popupBookingModal.addEventListener('click', (e) => {
      if (e.target === popupBookingModal) closePopup();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closePopup();
    });
  }

  /* ---------- Venue Booking Scene — Quote Carousels ---------- */
  function initQuoteCarousel(carouselId, dotsId) {
    const carousel = document.getElementById(carouselId);
    const dotsWrap = document.getElementById(dotsId);
    if (!carousel || !dotsWrap) return;

    const quotes = carousel.querySelectorAll('.vbs-quote');
    if (!quotes.length) return;

    let current = 0;
    let timer;

    /* Build dots */
    quotes.forEach((_, i) => {
      const btn = document.createElement('button');
      btn.className = 'vbs-qdot' + (i === 0 ? ' active' : '');
      btn.setAttribute('aria-label', 'Quote ' + (i + 1));
      btn.addEventListener('click', () => { goTo(i); resetTimer(); });
      dotsWrap.appendChild(btn);
    });

    function goTo(index) {
      if (!quotes[current] || !quotes[index]) return;
      quotes[current].classList.remove('active');
      if (dotsWrap.children[current]) dotsWrap.children[current].classList.remove('active');
      current = index;
      quotes[current].classList.add('active');
      if (dotsWrap.children[current]) dotsWrap.children[current].classList.add('active');
    }

    function resetTimer() {
      clearInterval(timer);
      timer = setInterval(() => goTo((current + 1) % quotes.length), 4500);
    }
    resetTimer();
  }

  initQuoteCarousel('lawnQuoteCarousel', 'lawnQuoteDots');
  initQuoteCarousel('hallQuoteCarousel', 'hallQuoteDots');

  /* ---------- Feature Pills (Lawn/Hall facility chips) — tap-to-open on
     touch devices, since :hover never fires there. Works alongside the
     existing CSS :hover behavior for mouse users; doesn't replace it. */
  document.querySelectorAll('.vbs-pill-wrap').forEach(wrap => {
    const pill = wrap.querySelector('.vbs-pill');
    if (!pill) return;
    pill.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = wrap.classList.contains('open');
      document.querySelectorAll('.vbs-pill-wrap.open').forEach(w => w.classList.remove('open'));
      if (!isOpen) wrap.classList.add('open');
    });
  });
  document.addEventListener('click', () => {
    document.querySelectorAll('.vbs-pill-wrap.open').forEach(w => w.classList.remove('open'));
  });



  /* ---------- HTML Email Template Helper Functions (Visual Detail Cards) ---------- */
  function escapeHtml(value = '') {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function formatDisplayDate(dateStr) {
    if (!dateStr || dateStr === 'Not specified') return 'Not specified';
    try {
      const parts = String(dateStr).split('-');
      if (parts.length === 3) {
        const d = new Date(parts[0], parts[1] - 1, parts[2]);
        if (!isNaN(d.getTime())) {
          return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
        }
      }
    } catch (e) {}
    return dateStr;
  }

  function formatDisplayTime(timeStr) {
    if (!timeStr || timeStr === 'Not specified') return 'Not specified';
    try {
      const parts = String(timeStr).split(':');
      if (parts.length >= 2) {
        let hours = parseInt(parts[0], 10);
        const minutes = parts[1];
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12;
        return `${hours}:${minutes} ${ampm}`;
      }
    } catch (e) {}
    return timeStr;
  }

  function buildInquiryCardsHtml(data) {
    const name = escapeHtml(data.name || 'Not provided');
    const phone = escapeHtml(data.phone || 'Not provided');
    const cleanPhone = String(data.phone || '').replace(/[^0-9+]/g, '');
    const email = escapeHtml(data.email || 'Not provided');
    const venue = escapeHtml(data.venue || 'Tripura Convention');
    const eventType = escapeHtml(data.eventType || 'Event Inquiry');
    const eventDate = escapeHtml(formatDisplayDate(data.eventDate));
    const eventTime = escapeHtml(formatDisplayTime(data.eventTime));
    const guests = escapeHtml(data.guests || 'Not specified');
    const budget = escapeHtml(data.budget || 'Not specified');
    const requirements = escapeHtml(data.requirements || 'No special requirements specified.');
    const isContact = Boolean(data.isContactForm);

    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0; padding:0; background-color:#f8fafc; font-family:-apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing:antialiased; color:#0f172a;">
  <div style="background-color:#f8fafc; padding:32px 16px; min-height:100%;">
    
    <!-- MAIN CONTAINER -->
    <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px; margin:0 auto; background:#ffffff; border-radius:16px; overflow:hidden; border:1px solid #e2e8f0; box-shadow:0 4px 20px rgba(15, 23, 42, 0.04);">
      
      <!-- TOP HEADER BAR -->
      <tr>
        <td style="padding:24px 28px; border-bottom:1px solid #f1f5f9;">
          <table border="0" cellpadding="0" cellspacing="0" width="100%">
            <tr>
              <td style="vertical-align:middle;">
                <div style="font-size:11px; font-weight:700; letter-spacing:0.08em; text-transform:uppercase; color:#6366f1; margin-bottom:4px;">
                  TRIPURA CONVENTION
                </div>
                <h1 style="margin:0; font-size:20px; font-weight:700; color:#0f172a; letter-spacing:-0.01em;">
                  ${isContact ? 'New Client Message' : 'New Booking Inquiry'}
                </h1>
              </td>
              <td align="right" style="vertical-align:middle;">
                <span style="display:inline-block; background:#eef2ff; color:#4f46e5; border:1px solid #e0e7ff; border-radius:9999px; padding:6px 14px; font-size:12px; font-weight:600;">
                  ${eventType}${venue !== 'Tripura Convention' ? ` • ${venue}` : ''}
                </span>
              </td>
            </tr>
          </table>
        </td>
      </tr>

      <!-- BODY CONTENT -->
      <tr>
        <td style="padding:24px 28px;">

          ${!isContact ? `
          <!-- KEY METRICS ROW (DASHBOARD KPI CARDS) -->
          <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin-bottom:20px;">
            <tr>
              <!-- METRIC 1: EVENT DATE -->
              <td width="32%" style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:14px 16px; vertical-align:top;">
                <div style="font-size:11px; font-weight:600; color:#64748b; text-transform:uppercase; letter-spacing:0.04em; margin-bottom:6px;">
                  Event Date
                </div>
                <div style="font-size:16px; font-weight:700; color:#0f172a;">
                  ${eventDate}
                </div>
              </td>
              <td width="2%"></td>
              <!-- METRIC 2: GUESTS -->
              <td width="32%" style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:14px 16px; vertical-align:top;">
                <div style="font-size:11px; font-weight:600; color:#64748b; text-transform:uppercase; letter-spacing:0.04em; margin-bottom:6px;">
                  Expected Guests
                </div>
                <div style="font-size:18px; font-weight:700; color:#0f172a;">
                  ${guests}
                </div>
              </td>
              <td width="2%"></td>
              <!-- METRIC 3: BUDGET -->
              <td width="32%" style="background:#f0fdf4; border:1px solid #bbf7d0; border-radius:12px; padding:14px 16px; vertical-align:top;">
                <div style="font-size:11px; font-weight:600; color:#15803d; text-transform:uppercase; letter-spacing:0.04em; margin-bottom:6px;">
                  Est. Budget
                </div>
                <div style="font-size:18px; font-weight:700; color:#16a34a;">
                  ${budget}
                </div>
              </td>
            </tr>
          </table>
          ` : ''}

          <!-- SECTION 1: CLIENT OVERVIEW -->
          <div style="border:1px solid #e2e8f0; border-radius:12px; padding:18px 20px; margin-bottom:16px; background:#ffffff;">
            <div style="font-size:12px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.05em; margin-bottom:14px; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
              Client Details
            </div>
            <table border="0" cellpadding="0" cellspacing="0" width="100%">
              <tr>
                <td style="padding:5px 0; font-size:13px; color:#64748b; width:120px;">Full Name</td>
                <td style="padding:5px 0; font-size:14px; color:#0f172a; font-weight:600;">${name}</td>
              </tr>
              <tr>
                <td style="padding:5px 0; font-size:13px; color:#64748b;">Phone Number</td>
                <td style="padding:5px 0; font-size:14px;">
                  <a href="tel:${cleanPhone}" style="color:#4f46e5; font-weight:600; text-decoration:none;">
                    ${phone}
                  </a>
                </td>
              </tr>
              ${email !== 'Not provided' ? `
              <tr>
                <td style="padding:5px 0; font-size:13px; color:#64748b;">Email Address</td>
                <td style="padding:5px 0; font-size:14px;">
                  <a href="mailto:${email}" style="color:#0f172a; text-decoration:underline;">${email}</a>
                </td>
              </tr>` : ''}
            </table>
          </div>

          ${!isContact ? `
          <!-- SECTION 2: VENUE & OCCASION -->
          <div style="border:1px solid #e2e8f0; border-radius:12px; padding:18px 20px; margin-bottom:16px; background:#ffffff;">
            <div style="font-size:12px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.05em; margin-bottom:14px; border-bottom:1px solid #f1f5f9; padding-bottom:8px;">
              Event Overview
            </div>
            <table border="0" cellpadding="0" cellspacing="0" width="100%">
              <tr>
                <td style="padding:5px 0; font-size:13px; color:#64748b; width:120px;">Venue Space</td>
                <td style="padding:5px 0; font-size:14px; color:#0f172a; font-weight:600;">
                  <span style="background:#f1f5f9; color:#334155; padding:3px 10px; border-radius:6px; font-size:13px; font-weight:600;">
                    ${venue}
                  </span>
                </td>
              </tr>
              <tr>
                <td style="padding:5px 0; font-size:13px; color:#64748b;">Occasion</td>
                <td style="padding:5px 0; font-size:14px; color:#0f172a; font-weight:600;">${eventType}</td>
              </tr>
            </table>
          </div>
          ` : ''}

          <!-- SECTION 3: NOTES / MESSAGE -->
          <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:18px 20px; margin-bottom:24px;">
            <div style="font-size:12px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.05em; margin-bottom:8px;">
              ${isContact ? 'Message' : 'Special Requirements'}
            </div>
            <div style="font-size:14px; color:#334155; line-height:1.6; white-space:pre-wrap;">${requirements}</div>
          </div>

          <!-- ACTION BUTTONS -->
          <table border="0" cellpadding="0" cellspacing="0" width="100%">
            <tr>
              <td align="left">
                <a href="tel:${cleanPhone}" style="background:#4f46e5; color:#ffffff; text-decoration:none; padding:11px 22px; border-radius:8px; font-weight:600; font-size:14px; display:inline-block; margin-right:10px;">
                  Call Client
                </a>
                ${email !== 'Not provided' ? `
                <a href="mailto:${email}" style="background:#ffffff; color:#334155; text-decoration:none; padding:10px 20px; border-radius:8px; font-weight:600; font-size:14px; display:inline-block; border:1px solid #cbd5e1;">
                  Send Email
                </a>` : ''}
              </td>
            </tr>
          </table>

        </td>
      </tr>

      <!-- FOOTER -->
      <tr>
        <td style="background:#f8fafc; padding:18px 24px; text-align:center; border-top:1px solid #e2e8f0; font-size:12px; color:#64748b;">
          <div style="margin-bottom:4px; font-weight:700; color:#0f172a;">Tripura Convention Hall &amp; Open Lawn</div>
          <div>Angadichittampalle, Chevella Road, Telangana 501503</div>
          <div style="margin-top:6px; color:#94a3b8; font-size:11px;">Automated inquiry captured from tripuraconvention.com</div>
        </td>
      </tr>

    </table>
  </div>
</body>
</html>
`.trim();
  }

  /* ---------- Google Apps Script / Serverless Email API Endpoint Configuration ---------- */
  const SERVERLESS_ENDPOINT = "https://script.google.com/macros/s/AKfycbzD34gp5QmCB1GeANF4Mq7WEyjQetb6--epP5mygpcem1dHM8q-o8ufa2yWerqldmsQ/exec";

  /* ---------- Background Direct Form Submission (Visual HTML Cards via Google Apps Script) ---------- */
  const allForms = document.querySelectorAll('#bookingForm, #lawnBookingForm, #hallBookingForm, #popupBookingForm, #contactForm, #landingBookingForm, .event-booking-form');
  
  allForms.forEach(form => {
    const params = new URLSearchParams(window.location.search);
    const eventField = form.querySelector('[name="eventType"]');
    const eventFromUrl = params.get('event');
    if (eventField && eventFromUrl && !eventField.value) eventField.value = eventFromUrl;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const submitBtn = form.querySelector('button[type="submit"]');
      const originalBtnText = submitBtn ? submitBtn.innerHTML : 'Submit';

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Submitting...`;
      }

      const formData = new FormData(form);
      const name = formData.get('fullName') || formData.get('name') || 'Customer';
      const phone = formData.get('phone') || 'Not provided';
      const email = formData.get('email') || 'Not provided';
      const eventType = formData.get('eventType') || 'Event Inquiry';
      const eventDate = formData.get('eventDate') || 'Not specified';
      const guests = formData.get('guests') || 'Not specified';
      const rawBudget = formData.get('budget');
      const budget = rawBudget ? `₹${Number(rawBudget).toLocaleString('en-IN')}` : 'Not specified';
      const requirements = formData.get('requirements') || formData.get('message') || 'None';
      let venue = formData.get('venue') || form.getAttribute('data-venue') || 'Tripura Convention';

      const isContactForm = form.id === 'contactForm';
      const targetEmail = 'Tripuraconvention9696@gmail.com';

      // Executive structured plain-text layout
      const fallbackMessage = [
        `══════════════════════════════════════════════`,
        `  TRIPURA CONVENTION — ${isContactForm ? 'CLIENT INQUIRY' : 'BOOKING INQUIRY'}`,
        `══════════════════════════════════════════════`,
        `CLIENT DETAILS:`,
        `• Name: ${name}`,
        `• Phone: ${phone}`,
        `• Email: ${email}`,
        ``,
        isContactForm ? `MESSAGE:\n${requirements}` : [
          `EVENT DETAILS:`,
          `• Venue Space: ${venue}`,
          `• Event Occasion: ${eventType}`,
          `• Event Date: ${formatDisplayDate(eventDate)}`,
          `• Expected Guests: ${guests}`,
          `• Estimated Budget: ${budget}`,
          ``,
          `SPECIAL REQUIREMENTS:`,
          `${requirements}`
        ].join('\n'),
        `══════════════════════════════════════════════`
      ].join('\n');

      // Serverless JSON payload
      const serverlessPayload = {
        name: name,
        phone: phone,
        email: email,
        venue: venue,
        eventType: eventType,
        eventDate: eventDate,
        guests: guests,
        budget: budget,
        requirements: requirements,
        isContactForm: isContactForm
      };

      // Web3Forms payload (clean executive fields without raw HTML code dump)
      const web3Payload = {
        access_key: "49538f2e-7172-4714-99cc-c644e6b6ede7",
        to_email: targetEmail,
        subject: isContactForm 
          ? `New Inquiry from ${name} - Tripura Convention` 
          : `New ${venue} Booking Inquiry - ${name} (${eventType})`,
        from_name: "Tripura Convention Website",
        name: name,
        phone: phone,
        email: email,
        venue: venue,
        event_type: eventType,
        event_date: formatDisplayDate(eventDate),
        guests: guests,
        budget: budget,
        requirements: requirements,
        message: fallbackMessage
      };

      // 1. Send via Google Apps Script (or Serverless Endpoint)
      let sentSuccessfully = false;
      if (SERVERLESS_ENDPOINT && SERVERLESS_ENDPOINT.trim() !== '') {
        try {
          await fetch(SERVERLESS_ENDPOINT.trim(), {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify(serverlessPayload)
          });
          sentSuccessfully = true;
        } catch (err) {
          console.warn('Endpoint unreachable, falling back to backup relay.', err);
        }
      }

      // 2. Backup Relay (Web3Forms) if serverless not configured or offline
      if (!sentSuccessfully) {
        try {
          await fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify(web3Payload)
          }).catch(() => {});
        } catch (err) {
          console.log('Submission processed');
        }
      }

      // Restore submit button state
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
      }

      // Close popup modal if open
      const popupModal = document.getElementById('popupBookingModal');
      if (popupModal) popupModal.classList.remove('open', 'show');

      // 3. Display Custom In-Page Success Modal inside the web app
      showSuccessModal({
        name: name,
        phone: phone,
        email: email,
        venue: venue,
        eventType: eventType
      });

      form.reset();
    });
  });

  // Custom In-Page Success Modal
  function showSuccessModal(data) {
    let modal = document.getElementById('submissionSuccessModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'submissionSuccessModal';
      modal.className = 'modal-overlay';
      modal.innerHTML = `
        <div class="modal-box success-modal-box" style="max-width:480px; text-align:center; padding:36px 28px; background:#fff; border-radius:16px; box-shadow:0 24px 60px rgba(0,0,0,0.35); position:relative;">
          <div style="width:70px; height:70px; background:rgba(46,125,50,0.1); color:#2e7d32; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:2.2rem; margin:0 auto 18px;">
            ✓
          </div>
          <h3 style="font-family:var(--font-display); font-size:1.6rem; color:var(--color-royal); margin-bottom:10px;">Inquiry Submitted!</h3>
          <p style="font-size:0.95rem; color:#555; line-height:1.6; margin-bottom:20px;">
            Thank you, <strong id="succName"></strong>! Your details have been sent directly to <strong>Tripura Convention</strong>.
          </p>
          <div style="background:#f8f9fa; padding:14px; border-radius:10px; font-size:0.88rem; color:#444; text-align:left; margin-bottom:24px; border-left:4px solid var(--color-gold);">
            <div style="margin-bottom:4px;"><strong>Venue:</strong> <span id="succVenue"></span></div>
            <div style="margin-bottom:4px;"><strong>Event Type:</strong> <span id="succEvent"></span></div>
            <div><strong>Contact Phone:</strong> <span id="succPhone"></span></div>
          </div>
          <p style="font-size:0.85rem; color:#777; margin-bottom:20px;">Our management team will contact you within 24 hours.</p>
          <button id="succCloseBtn" class="btn btn-primary" style="width:100%;">Done</button>
        </div>
      `;
      document.body.appendChild(modal);

      modal.querySelector('#succCloseBtn').addEventListener('click', () => {
        modal.classList.remove('open', 'show');
      });
      modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('open', 'show');
      });
    }

    modal.querySelector('#succName').textContent = data.name;
    modal.querySelector('#succVenue').textContent = data.venue;
    modal.querySelector('#succEvent').textContent = data.eventType;
    modal.querySelector('#succPhone').textContent = data.phone;

    modal.classList.add('open', 'show');
  }

  /* ---------- FAQ Accordion (if present) ---------- */
  document.querySelectorAll('.faq-question').forEach(q => {
    q.addEventListener('click', () => {
      const item = q.parentElement;
      if (item) item.classList.toggle('open');
    });
  });

  /* ---------- Gallery: Direct click to open full image lightbox modal ---------- */
  // Tapping or clicking any gallery item directly opens the full-screen image modal without an intermediate hover overlay.

  /* ---------- Performance: Smart Video Viewport Controller ---------- */
  // Pauses heavy background videos when off-screen to free CPU/GPU threads and eliminate mobile latency
  if ('IntersectionObserver' in window) {
    const videoObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const video = entry.target;
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('#aboutVideo, #planVideo, .plan-events-bg-video, .about-anim-canvas').forEach(v => {
      if (v instanceof HTMLVideoElement) {
        videoObserver.observe(v);
      }
    });
  }

  /* ---------- Aaron Iker Smoke Range Slider Component ---------- */
  (function initSmokeSliders() {
    const random = (min, max) => min + Math.random() * (max - min);
    const between = (min, max, percent) => max - (max - min) * (1 - percent);

    function createSmokeParticle(sliderWrap, input, percent, thumbX) {
      const particle = document.createElement('div');
      particle.classList.add('smoke');
      sliderWrap.appendChild(particle);

      const size = random(between(12, 24, percent), between(24, 38, percent));
      const dur = random(0.7, 1.2);
      const targetY = random(-25, -80);
      const targetX = thumbX + random(-25, 25);

      particle.style.width = size + 'px';
      particle.style.height = size + 'px';
      particle.style.left = thumbX + 'px';
      particle.style.top = '0px';

      let startTime = performance.now();
      function animate(now) {
        let elapsed = (now - startTime) / 1000;
        let progress = Math.min(elapsed / dur, 1);

        let scale = Math.sin(progress * Math.PI);
        let currY = targetY * progress;
        let currX = thumbX + (targetX - thumbX) * progress;

        particle.style.transform = `translate(${currX - thumbX}px, ${currY}px) scale(${scale})`;
        particle.style.opacity = (1 - progress).toString();

        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          particle.remove();
        }
      }
      requestAnimationFrame(animate);
    }

    document.querySelectorAll('.slider').forEach(sliderWrap => {
      const input = sliderWrap.querySelector('input[type="range"]');
      if (!input) return;

      const valDisplayId = input.id + 'Value';
      const valDisplay = document.getElementById(valDisplayId);

      function updateSlider() {
        const min = parseFloat(input.min) || 0;
        const max = parseFloat(input.max) || 100;
        const val = parseFloat(input.value) || min;
        const percent = (val - min) / (max - min);

        // Update fill gradient
        const pctFormatted = (percent * 100).toFixed(1) + '%';
        input.style.background = `linear-gradient(90deg, var(--color-gold, #d4af37) 0%, var(--color-gold, #d4af37) ${pctFormatted}, rgba(200, 200, 200, 0.35) ${pctFormatted}, rgba(200, 200, 200, 0.35) 100%)`;

        if (valDisplay) {
          valDisplay.textContent = val;
        }

        return { percent, val };
      }

      let isSliding = false;
      let smokeInterval = null;

      function spawnSmoke() {
        if (!isSliding) return;
        const rect = input.getBoundingClientRect();
        const min = parseFloat(input.min) || 0;
        const max = parseFloat(input.max) || 100;
        const val = parseFloat(input.value) || min;
        const percent = (val - min) / (max - min);
        const thumbX = percent * (rect.width - 24);

        createSmokeParticle(sliderWrap, input, percent, thumbX);
      }

      input.addEventListener('input', () => {
        updateSlider();
        spawnSmoke();
      });

      input.addEventListener('pointerdown', () => {
        isSliding = true;
        clearInterval(smokeInterval);
        smokeInterval = setInterval(spawnSmoke, 80);
      });

      window.addEventListener('pointerup', () => {
        if (isSliding) {
          isSliding = false;
          clearInterval(smokeInterval);
        }
      });

      // Initial call
      updateSlider();
    });
  })();

});
