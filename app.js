/* MOADE Associates — Interface, Scroll Choreography & Interactive Behaviors */

(function () {
  'use strict';

  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reducedMotion) {
    document.documentElement.classList.add('js-ready');
  }

  /* 00. Multi-Page Hash SPA Router ------------------------------------------ */
  var spaPages = Array.prototype.slice.call(document.querySelectorAll('.spa-page[data-route]'));
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('[data-nav-route]'));
  var routeTitles = {
    '/': 'MOADE Associates | Legal + Strategic Advisory in Africa',
    '/services': 'Practice Areas | MOADE Associates',
    '/about': 'About | MOADE Associates',
    '/works': 'Legal Works & Roster | MOADE Associates',
    '/clients': 'Clients & Voices | MOADE Associates',
    '/contact': 'Contact & Consultation | MOADE Associates'
  };
  var legacyRouteMap = {
    'top': '/',
    'impact': '/',
    'videos': '/',
    'services': '/services',
    'about': '/about',
    'works': '/works',
    'testimonials': '/clients',
    'clients': '/clients',
    'contact': '/contact'
  };
  var currentRoute = '/';

  function resolveRouteFromHash() {
    var raw = (window.location.hash || '').replace(/^#/, '').trim();
    if (!raw || raw === '/') return '/';
    if (raw.charAt(0) === '/') {
      var clean = raw.replace(/\/+$/, '') || '/';
      return routeTitles[clean] ? clean : '/';
    }
    var mapped = legacyRouteMap[raw.toLowerCase()];
    return mapped || '/';
  }

  function activateRoute(route, shouldScroll) {
    var target = routeTitles[route] ? route : '/';
    currentRoute = target;

    spaPages.forEach(function (page) {
      var active = page.getAttribute('data-route') === target;
      page.classList.toggle('is-active', active);
      page.setAttribute('aria-hidden', active ? 'false' : 'true');
    });

    navLinks.forEach(function (link) {
      var active = link.getAttribute('data-nav-route') === target;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });

    document.title = routeTitles[target];

    var showcaseVid = document.getElementById('showcase-brand-video');
    if (showcaseVid && target !== '/') showcaseVid.pause();

    if (shouldScroll) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }

  window.addEventListener('hashchange', function () {
    activateRoute(resolveRouteFromHash(), true);
  });

  if (spaPages.length > 0) {
    activateRoute(resolveRouteFromHash(), false);
  }

  /* 0a. Medium & Desktop Opening Stage, Scroll-Coupled Video & Brand Audio -- */
  var openingStage = document.getElementById('opening-stage');
  var openingSpacer = document.getElementById('opening-spacer');
  var openingStageInner = document.getElementById('opening-stage-inner');
  var openingBrandVideo = document.getElementById('opening-brand-video');
  var openingSoundBtn = document.getElementById('opening-sound-btn');
  var openingSoundOnIcon = document.getElementById('opening-sound-on-icon');
  var openingSoundOffIcon = document.getElementById('opening-sound-off-icon');
  var openingScrollCue = document.getElementById('opening-scroll-cue');
  var brandAudio = document.getElementById('brand-audio');
  var headerSoundBtn = document.getElementById('header-sound-btn');
  var showcaseVideo = document.getElementById('showcase-brand-video');
  var showcasePlaySoundBtn = document.getElementById('showcase-play-sound-btn');
  var showcaseReplayCurtainBtn = document.getElementById('showcase-replay-curtain-btn');
  var footerAmbientVideo = document.getElementById('footer-ambient-video');
  var openingVideoFinished = false;
  var openingScrollRaf = null;
  var userMutedAudio = false;
  var OPENING_RUNWAY = 340;

  function isSlowOrSaveData() {
    var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (!conn) return false;
    if (conn.saveData) return true;
    var type = (conn.effectiveType || '').toLowerCase();
    return type === 'slow-2g' || type === '2g';
  }

  function hydrateVideo(vid) {
    if (!vid) return false;
    if (!vid.getAttribute('src') && vid.dataset && vid.dataset.src) {
      vid.setAttribute('src', vid.dataset.src);
      vid.load();
    }
    return true;
  }

  function isOpeningActive() {
    return !!(openingStage && currentRoute === '/' && window.innerWidth >= 768 && !reducedMotion && !isSlowOrSaveData());
  }

  function showOpeningScrollCue() {
    if (!openingScrollCue) return;
    if (window.scrollY < 32 && isOpeningActive()) {
      openingScrollCue.classList.add('is-visible');
    }
  }

  function syncOpeningStage() {
    openingScrollRaf = null;
    var hdr = document.getElementById('site-header');
    if (!isOpeningActive()) {
      if (openingStage) {
        openingStage.style.opacity = '0';
        openingStage.style.visibility = 'hidden';
        openingStage.style.pointerEvents = 'none';
      }
      if (openingSpacer && isSlowOrSaveData()) {
        openingSpacer.style.display = 'none';
      }
      if (openingStageInner) openingStageInner.style.transform = '';
      if (hdr) {
        hdr.classList.remove('is-hidden-for-intro');
        hdr.style.opacity = '';
        hdr.style.transform = '';
        hdr.style.pointerEvents = '';
      }
      if (openingScrollCue) openingScrollCue.classList.remove('is-visible');
      return;
    }

    if (openingBrandVideo && !openingBrandVideo.getAttribute('src')) {
      hydrateVideo(openingBrandVideo);
      var initOp = openingBrandVideo.play();
      if (initOp && typeof initOp.catch === 'function') initOp.catch(function () {});
    }

    var runway = (openingSpacer && openingSpacer.offsetHeight) || OPENING_RUNWAY;
    var p = Math.max(0, Math.min(1, window.scrollY / runway));
    /* Smooth cubic ease-out for silky cross-dissolve */
    var eased = 1 - Math.pow(1 - p, 2);

    if (openingStage) {
      var overlayAlpha = Math.max(0, 1 - eased);
      openingStage.style.opacity = overlayAlpha.toFixed(3);
      var gone = overlayAlpha <= 0.02;
      openingStage.style.visibility = gone ? 'hidden' : 'visible';
      openingStage.style.pointerEvents = gone ? 'none' : 'auto';
    }

    if (openingStageInner) {
      var scale = 1 + eased * 0.1;
      var lift = -eased * 34;
      openingStageInner.style.transform = 'translate3d(0,' + lift.toFixed(1) + 'px,0) scale(' + scale.toFixed(3) + ')';
    }

    if (openingScrollCue) {
      if (window.scrollY > 28) {
        openingScrollCue.classList.remove('is-visible');
      } else if (openingVideoFinished) {
        openingScrollCue.classList.add('is-visible');
      }
    }

    if (hdr) {
      /* Navbar glides smoothly 1:1 with scroll progress p (no sharp pop) */
      var navProgress = Math.max(0, Math.min(1, (p - 0.08) / 0.72));
      hdr.classList.remove('is-hidden-for-intro');
      hdr.style.opacity = navProgress.toFixed(3);
      hdr.style.transform = 'translate3d(0,' + ((1 - navProgress) * -24).toFixed(1) + 'px,0)';
      hdr.style.pointerEvents = navProgress < 0.2 ? 'none' : 'auto';
    }
  }

  function setAudioUiPlaying(playing) {
    if (headerSoundBtn) {
      headerSoundBtn.classList.toggle('is-playing', playing);
      headerSoundBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
      headerSoundBtn.setAttribute('aria-label', playing ? 'Pause MOADE brand sound' : 'Play MOADE brand sound');
    }
    if (showcasePlaySoundBtn) {
      var label = showcasePlaySoundBtn.querySelector('span');
      if (label) label.textContent = playing ? 'Pause Orchestral Sound' : 'Play with Orchestral Sound';
    }
    if (openingSoundBtn) {
      openingSoundBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
      openingSoundBtn.setAttribute('aria-label', playing ? 'Pause intro sound' : 'Play intro sound');
      if (openingSoundOnIcon) openingSoundOnIcon.classList.toggle('hidden', !playing);
      if (openingSoundOffIcon) openingSoundOffIcon.classList.toggle('hidden', playing);
    }
  }

  function playBrandAudio(restart) {
    if (!brandAudio) return;
    if (restart) brandAudio.currentTime = 0;
    var p = brandAudio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(function () { setAudioUiPlaying(false); });
    }
  }

  function pauseBrandAudio() {
    if (!brandAudio) return;
    brandAudio.pause();
    setAudioUiPlaying(false);
  }

  if (brandAudio) {
    brandAudio.addEventListener('play', function () { setAudioUiPlaying(true); });
    brandAudio.addEventListener('pause', function () { setAudioUiPlaying(false); });
    brandAudio.addEventListener('ended', function () { setAudioUiPlaying(false); });
  }

  if (headerSoundBtn && brandAudio) {
    headerSoundBtn.addEventListener('click', function () {
      if (brandAudio.paused) {
        userMutedAudio = false;
        playBrandAudio(true);
      } else {
        userMutedAudio = true;
        pauseBrandAudio();
      }
    });
  }

  if (openingSoundBtn && brandAudio) {
    openingSoundBtn.addEventListener('click', function () {
      if (brandAudio.paused) {
        userMutedAudio = false;
        playBrandAudio(false);
      } else {
        userMutedAudio = true;
        pauseBrandAudio();
      }
    });
  }

  /* Default sound ON during opening stage (with first-gesture unlock if browser blocks unmuted autoplay) */
  if (brandAudio && isOpeningActive()) {
    var unlockEvents = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
    function removeUnlockListeners() {
      unlockEvents.forEach(function (evt) {
        window.removeEventListener(evt, unlockDefaultAudio);
      });
    }
    function unlockDefaultAudio(e) {
      removeUnlockListeners();
      if (userMutedAudio || !brandAudio.paused) return;
      if (e && e.target && openingSoundBtn && openingSoundBtn.contains(e.target)) return;
      playBrandAudio(true);
    }
    var initialPlay = brandAudio.play();
    if (initialPlay && typeof initialPlay.catch === 'function') {
      initialPlay.catch(function () {
        setAudioUiPlaying(false);
        unlockEvents.forEach(function (evt) {
          window.addEventListener(evt, unlockDefaultAudio, { passive: true });
        });
      });
    }
  }

  if (openingBrandVideo) {
    /* Reveal down-arrow cue right after the first draw-in finishes (~5.2s) */
    openingBrandVideo.addEventListener('timeupdate', function () {
      if (!openingVideoFinished && openingBrandVideo.currentTime >= 5.2) {
        openingVideoFinished = true;
        showOpeningScrollCue();
      }
    });
    setTimeout(function () {
      if (!openingVideoFinished && isOpeningActive()) {
        openingVideoFinished = true;
        showOpeningScrollCue();
      }
    }, 5600);
  }

  if (openingScrollCue) {
    openingScrollCue.addEventListener('click', function () {
      var runway = (openingSpacer && openingSpacer.offsetHeight) || OPENING_RUNWAY;
      window.scrollTo({ top: runway, behavior: reducedMotion ? 'auto' : 'smooth' });
    });
  }

  if (openingStage) {
    window.addEventListener('scroll', function () {
      if (openingScrollRaf === null) {
        openingScrollRaf = window.requestAnimationFrame(syncOpeningStage);
      }
    }, { passive: true });
    window.addEventListener('resize', syncOpeningStage, { passive: true });
    window.addEventListener('hashchange', syncOpeningStage);
    syncOpeningStage();
  }

  /* Cinema Switcher (#videos) */
  var cinemaTabs = Array.prototype.slice.call(document.querySelectorAll('[data-cinema-tab]'));
  var cinemaPanels = Array.prototype.slice.call(document.querySelectorAll('[data-cinema-panel]'));
  cinemaTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var key = tab.getAttribute('data-cinema-tab');
      var targetId = 'cinema-' + key;
      cinemaTabs.forEach(function (t) {
        var active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      cinemaPanels.forEach(function (panel) {
        panel.classList.toggle('hidden', panel.id !== targetId);
      });
      if (key !== 'brand-film') {
        if (showcaseVideo) showcaseVideo.pause();
        pauseBrandAudio();
      } else if (showcaseVideo && !reducedMotion) {
        var sp = showcaseVideo.play();
        if (sp && typeof sp.catch === 'function') sp.catch(function () {});
      }
    });
  });

  if (showcasePlaySoundBtn && showcaseVideo && brandAudio) {
    showcasePlaySoundBtn.addEventListener('click', function () {
      if (brandAudio.paused) {
        hydrateVideo(showcaseVideo);
        showcaseVideo.currentTime = 0;
        var sp = showcaseVideo.play();
        if (sp && typeof sp.catch === 'function') sp.catch(function () {});
        playBrandAudio(true);
      } else {
        pauseBrandAudio();
      }
    });
  }

  if (showcaseReplayCurtainBtn) {
    showcaseReplayCurtainBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
      if (openingBrandVideo) {
        hydrateVideo(openingBrandVideo);
        openingBrandVideo.currentTime = 0;
        var op = openingBrandVideo.play();
        if (op && typeof op.catch === 'function') op.catch(function () {});
      }
      playBrandAudio(true);
    });
  }

  /* Lazy Viewport Hydration & Playback for Showcase & Footer Ambient Videos */
  if (!reducedMotion && !isSlowOrSaveData() && 'IntersectionObserver' in window) {
    var mediaObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var vid = entry.target;
        if (entry.isIntersecting && !document.hidden) {
          hydrateVideo(vid);
          if (vid === footerAmbientVideo) vid.playbackRate = 0.75;
          var vp = vid.play();
          if (vp && typeof vp.catch === 'function') vp.catch(function () {});
        } else if (vid.getAttribute('src')) {
          vid.pause();
        }
      });
    }, { threshold: 0.2 });

    if (showcaseVideo) mediaObs.observe(showcaseVideo);
    if (footerAmbientVideo) mediaObs.observe(footerAmbientVideo);
  }

  /* 0. SEO Host Synchronizer (Supports GitHub Pages & Custom Domain) -------- */
  try {
    var host = window.location.hostname;
    if (host === 'moadeassociates.com' || host === 'www.moadeassociates.com') {
      var can = document.getElementById('canonical-link');
      if (can) can.setAttribute('href', 'https://moadeassociates.com/');
      var ogUrl = document.getElementById('og-url');
      if (ogUrl) ogUrl.setAttribute('content', 'https://moadeassociates.com/');
      var ogImg = document.getElementById('og-image');
      if (ogImg) ogImg.setAttribute('content', 'https://moadeassociates.com/assets/images/og-image.jpg');
      var ogSec = document.getElementById('og-image-secure');
      if (ogSec) ogSec.setAttribute('content', 'https://moadeassociates.com/assets/images/og-image.jpg');
      var twImg = document.getElementById('tw-image');
      if (twImg) twImg.setAttribute('content', 'https://moadeassociates.com/assets/images/og-image.jpg');
    }
  } catch (e) {}

  /* 1. Adaptive Header Scroll State ----------------------------------------- */
  var header = document.getElementById('site-header');
  function updateHeader() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  }
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  /* 2. Mobile Navigation Menu ----------------------------------------------- */
  var menu = document.getElementById('mobile-menu');
  var menuToggle = document.getElementById('menu-toggle');
  var menuClose = document.getElementById('menu-close');

  function openMenu() {
    if (!menu) return;
    menu.classList.add('open');
    menu.setAttribute('aria-hidden', 'false');
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('menu-open');
  }

  function closeMenu() {
    if (!menu) return;
    menu.classList.remove('open');
    menu.setAttribute('aria-hidden', 'true');
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', function () {
      if (menu && menu.classList.contains('open')) closeMenu();
      else openMenu();
    });
  }
  if (menuClose) menuClose.addEventListener('click', closeMenu);
  if (menu) {
    menu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });
  }

  /* 3. Modal System (Search, Join Us, Speak to Lawyer, Privacy, Terms) ------ */
  var activeModal = null;

  function openModal(modalId) {
    var modal = document.getElementById(modalId);
    if (!modal) return;
    closeMenu();
    if (activeModal && activeModal !== modal) closeModal(activeModal);
    modal.classList.add('open');
    document.body.classList.add('modal-open');
    activeModal = modal;
    var firstInput = modal.querySelector('input, textarea, select, button');
    if (firstInput) firstInput.focus();
  }

  function closeModal(modal) {
    if (!modal) modal = activeModal;
    if (!modal) return;
    modal.classList.remove('open');
    activeModal = null;
    if (!document.querySelector('.modal-backdrop.open')) {
      document.body.classList.remove('modal-open');
    }
  }

  document.querySelectorAll('[data-open-modal]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      openModal(btn.getAttribute('data-open-modal'));
    });
  });

  document.querySelectorAll('[data-close-modal]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      closeModal();
    });
  });

  document.querySelectorAll('.modal-backdrop').forEach(function (backdrop) {
    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) closeModal(backdrop);
    });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (activeModal) closeModal(activeModal);
      if (menu && menu.classList.contains('open')) closeMenu();
    }
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      openModal('search-modal');
    }
  });

  /* Search Filter Behavior */
  var searchInput = document.getElementById('site-search-input');
  var searchResultsList = document.getElementById('search-results-list');
  if (searchInput && searchResultsList) {
    searchInput.addEventListener('input', function () {
      var query = searchInput.value.trim().toLowerCase();
      var entries = searchResultsList.querySelectorAll('.search-entry');
      entries.forEach(function (item) {
        var text = item.textContent.toLowerCase();
        item.style.display = text.indexOf(query) !== -1 ? '' : 'none';
      });
    });
  }

  /* 4. Bidirectional Scroll-Driven Impact Accordion (#impact) --------------- */
  var impactSection = document.getElementById('impact');
  var impactAccordion = document.getElementById('impact-accordion');
  var impactPanels = impactAccordion ? Array.prototype.slice.call(impactAccordion.querySelectorAll('[data-impact-panel]')) : [];
  var impactDots = Array.prototype.slice.call(document.querySelectorAll('[data-impact-dot]'));
  var impactReadout = document.getElementById('impact-step-readout');
  var impactIdx = 0;
  var impactScrollRaf = null;

  function setImpactPanel(index) {
    if (!impactPanels.length) return;
    var nextIdx = Math.max(0, Math.min(impactPanels.length - 1, index));
    if (nextIdx === impactIdx && impactPanels[nextIdx].classList.contains('is-active')) return;
    impactIdx = nextIdx;

    impactPanels.forEach(function (panel, i) {
      var active = i === impactIdx;
      panel.classList.toggle('is-active', active);
      panel.setAttribute('aria-expanded', active ? 'true' : 'false');
    });

    impactDots.forEach(function (dot, i) {
      var active = i === impactIdx;
      dot.classList.toggle('w-8', active);
      dot.classList.toggle('bg-cyan', active);
      dot.classList.toggle('w-2.5', !active);
      dot.classList.toggle('bg-white/25', !active);
    });

    if (impactReadout) {
      impactReadout.textContent = '0' + (impactIdx + 1) + ' / 0' + impactPanels.length;
    }
  }

  function syncImpactFromScroll() {
    impactScrollRaf = null;
    if (!impactSection || !impactPanels.length || reducedMotion || currentRoute !== '/') return;
    if (window.innerWidth < 1024) return;
    var rect = impactSection.getBoundingClientRect();
    var scrollable = impactSection.offsetHeight - window.innerHeight;
    if (scrollable <= 0) return;
    var progress = Math.max(0, Math.min(1, -rect.top / scrollable));
    var targetIdx = Math.min(impactPanels.length - 1, Math.floor(progress * impactPanels.length));
    setImpactPanel(targetIdx);
  }

  if (impactSection && impactPanels.length) {
    window.addEventListener('scroll', function () {
      if (impactScrollRaf === null) {
        impactScrollRaf = window.requestAnimationFrame(syncImpactFromScroll);
      }
    }, { passive: true });

    impactPanels.forEach(function (panel, i) {
      panel.addEventListener('click', function () { setImpactPanel(i); });
      panel.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setImpactPanel(i);
        }
      });
    });

    impactDots.forEach(function (dot, i) {
      dot.addEventListener('click', function () { setImpactPanel(i); });
    });
  }

  /* 5. Scroll-Triggered Masked Reveals (Datasite Roll-Up) ------------------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal-block'));
  if (revealEls.length > 0 && !reducedMotion && 'IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  /* 6. Per-Row Monumental Number Counters (Datasite Impact) ----------------- */
  var counterEls = Array.prototype.slice.call(document.querySelectorAll('[data-counter]'));
  function animateCounter(el) {
    var target = parseInt(el.getAttribute('data-counter'), 10) || 0;
    var suffix = el.getAttribute('data-suffix') || '';
    if (reducedMotion) {
      el.textContent = target + suffix;
      return;
    }
    var duration = 1400;
    var startTime = null;
    function tick(now) {
      if (!startTime) startTime = now;
      var t = Math.min((now - startTime) / duration, 1);
      // Exponential ease-out for crisp deceleration
      var eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      el.textContent = Math.round(eased * target) + suffix;
      if (t < 1) window.requestAnimationFrame(tick);
      else el.textContent = target + suffix;
    }
    window.requestAnimationFrame(tick);
  }

  if (counterEls.length > 0 && 'IntersectionObserver' in window) {
    var counterObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.35 });

    counterEls.forEach(function (el) {
      counterObserver.observe(el);
    });
  }

  /* 7. Interactive 5-Step Practice Showcase (Datasite "Close the gaps") ----- */
  var practices = [
    {
      num: '01 / 05',
      tag: 'Corporate',
      title: 'Corporate & Commercial Law',
      desc: 'Foundational business structuring, transaction advisory, and commercial governance tailored for high-growth African enterprises.',
      items: [
        'Business Structuring & Incorporation',
        'Transaction Advisory',
        'Contract Drafting & Negotiation',
        'Corporate Governance',
        'Regulatory Compliance'
      ]
    },
    {
      num: '02 / 05',
      tag: 'Startups & Scaleups',
      title: 'Startups & Entrepreneurship Support',
      desc: 'Starting right matters. We provide early-stage founders and growing ventures with legal and strategic architecture to turn ideas into enduring enterprises.',
      items: [
        'Founders’ Agreements & Vesting',
        'Share Structuring & Cap Tables',
        'Investment Readiness & Due Diligence',
        'IP Assignment & Licensing',
        'Accelerator Compliance Frameworks'
      ]
    },
    {
      num: '03 / 05',
      tag: 'Entertainment & IP',
      title: 'Entertainment Law & Creative IP Strategy',
      desc: 'Strategic rights protection and commercial dealmaking for artists, record labels, film studios, and culture-shaping creative brands.',
      items: [
        'Entertainment Law & Talent Representation',
        'Copyrights, Trademarks & Licensing',
        'Content Distribution & Monetization',
        'IP Portfolio Strategy & Structures',
        'Record Label Set-Up & Operations'
      ]
    },
    {
      num: '04 / 05',
      tag: 'Dispute Resolution',
      title: 'Dispute Resolution & Risk Management',
      desc: 'Proactive risk audits and pragmatic dispute strategy designed to protect commercial relationships and resolve conflicts efficiently.',
      items: [
        'Commercial Dispute Resolution',
        'Mediation & Arbitration',
        'Employment & Contractual Disputes',
        'Risk Audits & Compliance Reviews'
      ]
    },
    {
      num: '05 / 05',
      tag: 'Training & Advisory',
      title: 'Training, Advisory & Capacity Building',
      desc: 'Executive legal workshops and structured governance training equipping founders, SMEs, and impact teams to operate with confidence.',
      items: [
        'Legal Training for Entrepreneurs & SMEs',
        'Compliance & Ethics Workshops',
        'Strategic Advisory for Business Programs',
        'Capacity Building for Creative & Impact Projects'
      ]
    }
  ];

  var practiceIdx = 0;
  var pStepNum = document.getElementById('practice-step-num');
  var pTag = document.getElementById('practice-tag');
  var pTitle = document.getElementById('practice-title');
  var pDesc = document.getElementById('practice-desc');
  var pList = document.getElementById('practice-list');
  var pSlides = Array.prototype.slice.call(document.querySelectorAll('[data-practice-slide]'));
  var pDots = Array.prototype.slice.call(document.querySelectorAll('[data-practice-dot]'));
  var pChips = Array.prototype.slice.call(document.querySelectorAll('[data-practice-chip]'));
  var pPrev = document.getElementById('practice-prev');
  var pNext = document.getElementById('practice-next');

  function setPractice(index) {
    if (!pTitle || !pList) return;
    practiceIdx = (index + practices.length) % practices.length;
    var item = practices[practiceIdx];

    if (pStepNum) pStepNum.textContent = item.num;
    if (pTag) pTag.textContent = item.tag;
    pTitle.textContent = item.title;
    if (pDesc) pDesc.textContent = item.desc;

    pList.innerHTML = item.items.map(function (line) {
      return '<li class="flex items-center gap-2.5"><span class="size-1.5 shrink-0 rounded-full bg-cyan-deep"></span>' + line + '</li>';
    }).join('');

    pSlides.forEach(function (slide, i) {
      slide.classList.toggle('is-active', i === practiceIdx);
    });

    pDots.forEach(function (dot, i) {
      dot.classList.toggle('is-active', i === practiceIdx);
    });

    pChips.forEach(function (chip, i) {
      chip.classList.toggle('is-active', i === practiceIdx);
    });
  }

  if (pPrev) pPrev.addEventListener('click', function () { setPractice(practiceIdx - 1); });
  if (pNext) pNext.addEventListener('click', function () { setPractice(practiceIdx + 1); });
  pDots.forEach(function (dot, i) {
    dot.addEventListener('click', function () { setPractice(i); });
  });
  pChips.forEach(function (chip, i) {
    chip.addEventListener('click', function () { setPractice(i); });
  });

  /* 8. Tabbed Expertise Directory & Expand Toggle (AxiomLaw Pattern) -------- */
  var dirTabs = Array.prototype.slice.call(document.querySelectorAll('[data-dir-tab]'));
  var dirPanels = Array.prototype.slice.call(document.querySelectorAll('[data-dir-panel]'));

  dirTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var targetId = tab.getAttribute('data-dir-tab');
      dirTabs.forEach(function (t) {
        var active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      dirPanels.forEach(function (panel) {
        panel.classList.toggle('hidden', panel.id !== targetId);
      });
    });
  });

  var dirClamp = document.getElementById('directory-clamp');
  var dirExpandBtn = document.getElementById('directory-expand-btn');
  if (dirClamp && dirExpandBtn) {
    dirExpandBtn.addEventListener('click', function () {
      var expanded = dirClamp.classList.toggle('is-expanded');
      dirExpandBtn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
      var label = dirExpandBtn.querySelector('span');
      var icon = dirExpandBtn.querySelector('svg');
      if (label) label.textContent = expanded ? 'Show less' : 'View all capabilities';
      if (icon) icon.style.transform = expanded ? 'rotate(180deg)' : '';
    });
  }

  /* 9. Testimonial Stage (All 16 Verbatim Client Testimonials) -------------- */
  var testimonials = [
    {
      author: 'Mr Tunde “TNT” Moriolari',
      role: 'Managing Director & Entrepreneur — Multi-Business Portfolio',
      mono: 'TNT',
      quote: 'Working with MOADE Associates has been a great experience. From business registration and contract reviews to transaction negotiations and general legal support across our businesses, you and the team have been reliable, professional, and thorough. I appreciate having a team that understands our needs and provides the right guidance whenever we need it. Thank you so much.'
    },
    {
      author: 'Mr Wang',
      role: 'Private Client & Principal — 2-Year Strategic Legal Retainer',
      mono: 'MW',
      quote: 'I have worked with Moade Associates for about 2 years now; their service is professional, and they are always willing to provide additional advisory outside their scope of work. The quality of their actual work is exceptional as well with a listening ear to their clients to provide flexible agreements that can help further their business. I consider myself safe and protected with Moade by my side.'
    },
    {
      author: 'Oreoluwa Oluwatobi',
      role: 'The Yellow Oak · Iconic Stuff · Middle Men Publishing · Ashtag',
      logo: 'assets/images/logo-yellow-oak.png',
      badges: ['assets/images/logo-yellow-oak.png', 'assets/images/logo-iconic-stuff.png', 'assets/images/logo-ashtag.png'],
      quote: 'I think working with your team has blown away my expectations, you guys have made us very comfortable with details & ensured ease of understanding complex issues.'
    },
    {
      author: 'Street Church',
      role: 'Creative Ministry & Youth Culture Community',
      logo: 'assets/images/logo-street-church.png',
      quote: 'Moade Associates understands creative vision and mission-driven initiatives. Their counsel gives our community the legal confidence to produce culture-shifting events, content, and partnerships across Africa.'
    },
    {
      author: 'RD Studios / Prinda',
      role: 'Film, Television & Creative Production Studios',
      logo: 'assets/images/logo-rd-studios.png',
      quote: 'Exceptional legal precision in production agreements, IP management, and talent structures. Moade Associates provides invaluable advisory that keeps our studio protected and poised for scale.'
    },
    {
      author: 'Iconic Stuff Team',
      role: 'Lifestyle, Apparel & Creative Brand',
      logo: 'assets/images/logo-iconic-stuff.png',
      quote: 'Moade Associates has guided our branding, commercial agreements, and vendor partnerships with absolute diligence and creative understanding.'
    },
    {
      author: 'Gaise Baba',
      role: 'Recording & Performing Artist, Cultural Leader',
      logo: 'assets/images/gaise-baba-logo.png',
      quote: 'Working with MOADE Associates has been one of the most defining decisions for my organization. Their support goes far beyond legal services, they bring clarity, structure, and strategic insight into every conversation. They understand the heart of my work, the purpose behind it, and the vision ahead. Whether it’s navigating complex agreements, shaping long-term strategy, or managing partnerships, MOADE Associates consistently delivers excellence with sincerity, depth, and precision. What I appreciate most is their ability to simplify complexity without reducing meaning, to protect my interests without stifling creativity, and to advise with both legal mastery and spiritual intelligence. MOADE Associates has become more than a legal partner; they are a trusted counsel and an essential part of how we build, grow, and move with integrity.'
    },
    {
      author: 'Igwe Nancy',
      role: 'Label Manager — BME Records',
      logo: 'assets/images/logo-bme-hd.png',
      quote: 'At BME Records, we all want to express our sincere gratitude to Moade Associates for the exceptional work they have been doing. Working with Moade Associates has been nothing short of exceptional. Their professionalism, attention to detail, and deep understanding of the entertainment and business landscape have been invaluable to BME Records. From contract drafting to strategic legal advisory, their team has consistently demonstrated a high level of expertise and dedication. We consider them a trusted partner in our growth and operations. As someone who oversees multiple creative and business projects, I have found your guidance both reassuring and insightful. Your ability to simplify complex legal matters while prioritizing your clients’ best interests truly sets you apart. I am deeply grateful for your consistent professionalism and the peace of mind that your legal company provides.'
    },
    {
      author: 'Artcation Leadership',
      role: 'Creative Enterprise & Brand Development',
      logo: 'assets/images/logo-artcation.png',
      quote: 'Working with MOADE Associates has been one of the most seamless parts of building Artcation. From trademark registration to drafting partnership agreements, their attention to detail and understanding of creative businesses gave us the confidence to grow our brand the right way. They didn’t just handle the legalities, they understood our vision and helped protect it. Every document, every clause reflected the same care we put into our art. Having them on our side has been instrumental in shaping Artcation into the credible, future-ready brand it’s becoming.'
    },
    {
      author: 'Elara Development Company Limited',
      role: 'Real Estate & Infrastructure Development',
      logo: 'assets/images/logo-elara.png',
      quote: 'Our company has worked with Moade Associates for several years, and their expertise in real estate law has been invaluable. They are highly competent, professional, and consistently deliver effective legal support. Their deep understanding of the real estate sector and proactive approach make them an essential partner in our projects.'
    },
    {
      author: 'Cloudtoch Integrations',
      role: 'Smart Infrastructure & Technology',
      logo: 'assets/images/logo-cloudtoch.jpg',
      quote: 'Working with MOADE Associates has been a wonderful experience. As we are expanding, we need a reliable legal team. With Moade’s level of professionalism and how you handle our business, we have no doubts that we will be working with you for years to come. Thank you.'
    },
    {
      author: 'Cobalt Media Group',
      role: 'Entertainment & Media Production',
      logo: 'assets/images/logo-cobolt.jpg',
      quote: 'Moade & Associates provided top-notch legal and advisory services for our project. Their expertise and dedication gave us absolute peace of mind throughout our legal and commercial affairs.'
    },
    {
      author: 'Squared Lab',
      role: 'Venture Studio & Digital Acceleration',
      logo: 'assets/images/logo-squaredlab.jpg',
      quote: 'Their strategic support in corporate governance, contracts, and venture structuring made our business expansion seamless and legally robust.'
    },
    {
      author: 'Numio Technology',
      role: 'Fintech & Product Innovation',
      logo: 'assets/images/logo-numio.jpg',
      quote: 'Exceptional clarity, responsiveness, and genuine commercial insight in tech compliance and cross-border commercial strategy.'
    },
    {
      author: 'Ahava Living',
      role: 'Hospitality & Lifestyle Brand',
      logo: 'assets/images/logo-ahava.jpg',
      quote: 'A trustworthy partner who brings diligence and proactive foresight to every agreement. Highly dependable and strategic counsel.'
    },
    {
      author: 'Mrs Praise',
      role: 'Principal & Executive — Eureka',
      mono: 'PE',
      quote: 'I didn’t really understand the absolute need to have a lawyer and how much ease that decision could bring until that first call with MOADE Associates. I cannot overemphasise how important it is to have a team of seasoned lawyers handling your affairs. I don’t worry about so many things once I speak to MOADE Associates about my ventures. They provide sound counsel and quality documents. The Managing Partner, MJ, has wisdom that goes beyond just representing your legal interests; she also demonstrates a high level of intelligence in ensuring that a client has a cordial relationship with whoever they’re working with. Apart from the efficiency and urgency with which the team delivers on requests, I just couldn’t help but notice how each client is treated with respect. Every client is a big deal to them, and I get that sense every time I engage them.'
    }
  ];

  var currentIndex = 0;
  var quoteEl = document.getElementById('t-quote');
  var authorEl = document.getElementById('t-author');
  var roleEl = document.getElementById('t-role');
  var logoEl = document.getElementById('t-logo');
  var monoEl = document.getElementById('t-mono');
  var countEl = document.getElementById('t-count');
  var cardEl = document.getElementById('testimonial-card');
  var progressEl = document.getElementById('t-progress');
  var autoSlideTimer = null;

  function pad(n) {
    return (n < 10 ? '0' : '') + n;
  }

  function resetProgressBar() {
    if (!progressEl || reducedMotion) return;
    progressEl.style.animation = 'none';
    void progressEl.offsetWidth;
    progressEl.style.animation = '';
  }

  function renderTestimonial(idx) {
    if (!quoteEl || !authorEl || !roleEl) return;
    currentIndex = (idx + testimonials.length) % testimonials.length;
    var item = testimonials[currentIndex];

    if (cardEl && !reducedMotion) {
      cardEl.style.opacity = '0.45';
      cardEl.style.transform = 'translateY(6px)';
    }

    setTimeout(function () {
      quoteEl.textContent = '“' + item.quote + '”';
      authorEl.textContent = item.author;
      roleEl.textContent = item.role;

      if (monoEl && logoEl) {
        if (item.logo) {
          logoEl.src = item.logo;
          logoEl.alt = item.author;
          logoEl.style.display = '';
          monoEl.style.display = 'none';
        } else {
          monoEl.textContent = item.mono || '';
          monoEl.style.display = '';
          logoEl.style.display = 'none';
        }
      }

      var badgesEl = document.getElementById('t-badges');
      if (badgesEl) {
        if (item.badges && item.badges.length) {
          badgesEl.innerHTML = '<span class="font-mono text-[0.65rem] uppercase tracking-wider text-on-dark-muted mr-1">Brands:</span>' + item.badges.map(function (b) {
            return '<img src="' + b + '" class="size-7 rounded-full border border-white/20 bg-white p-0.5 object-contain" alt="Affiliated Brand">';
          }).join('');
          badgesEl.style.display = 'flex';
        } else {
          badgesEl.innerHTML = '';
          badgesEl.style.display = 'none';
        }
      }

      if (countEl) countEl.textContent = pad(currentIndex + 1) + ' / ' + pad(testimonials.length);
      resetProgressBar();

      if (cardEl) {
        cardEl.style.opacity = '1';
        cardEl.style.transform = 'translateY(0)';
      }
    }, reducedMotion ? 0 : 140);
  }

  function stopAutoSlide() {
    if (autoSlideTimer) {
      clearInterval(autoSlideTimer);
      autoSlideTimer = null;
    }
  }

  function startAutoSlide() {
    if (reducedMotion) return;
    stopAutoSlide();
    autoSlideTimer = setInterval(function () {
      if (!document.hidden) renderTestimonial(currentIndex + 1);
    }, 7000);
  }

  var prevBtn = document.getElementById('testimonial-prev');
  var nextBtn = document.getElementById('testimonial-next');
  if (prevBtn) prevBtn.addEventListener('click', function () { renderTestimonial(currentIndex - 1); startAutoSlide(); });
  if (nextBtn) nextBtn.addEventListener('click', function () { renderTestimonial(currentIndex + 1); startAutoSlide(); });

  if (cardEl) {
    cardEl.addEventListener('mouseenter', stopAutoSlide);
    cardEl.addEventListener('mouseleave', startAutoSlide);
  }

  renderTestimonial(0);
  startAutoSlide();

  /* 10. Form Dispatch Helpers ----------------------------------------------- */
  var MAX_CV_BYTES = 3 * 1024 * 1024;

  function field(id) {
    var el = document.getElementById(id);
    return el ? el.value.trim() : '';
  }

  function readAttachment(inputEl) {
    return new Promise(function (resolve) {
      if (!inputEl || !inputEl.files || !inputEl.files[0]) {
        resolve(null);
        return;
      }
      var file = inputEl.files[0];
      if (file.size > MAX_CV_BYTES) {
        resolve({ error: 'CV is ' + Math.round(file.size / 1048576 * 10) / 10 + ' MB. Please attach a file under 3 MB.' });
        return;
      }
      var reader = new FileReader();
      reader.onload = function () {
        var base64 = String(reader.result).replace(/^data:[^;]+;base64,/, '');
        resolve({ filename: file.name, contentBase64: base64 });
      };
      reader.onerror = function () {
        resolve({ error: 'We could not read that file. Please try a different copy of your CV.' });
      };
      reader.readAsDataURL(file);
    });
  }

  function setStatus(el, html, isError) {
    if (!el) return;
    el.innerHTML = html;
    el.classList.toggle('is-error', !!isError);
  }

  function setSubmitting(form, button, busy, busyLabel) {
    if (!button) return;
    var label = button.querySelector('span') || button;
    if (busy) {
      button.dataset.originalLabel = label.textContent;
      button.disabled = true;
      button.classList.add('opacity-60', 'pointer-events-none');
      label.textContent = busyLabel || 'Sending…';
    } else {
      button.disabled = false;
      button.classList.remove('opacity-60', 'pointer-events-none');
      if (button.dataset.originalLabel) label.textContent = button.dataset.originalLabel;
    }
  }

  function mailtoFallback(statusEl, recipient, subject, bodyText) {
    var link = 'mailto:' + recipient +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(bodyText);
    setStatus(statusEl,
      'Dispatch could not complete — email service may still be connecting. ' +
      '<a class="underline font-bold" href="' + link + '">Tap here to open your email app instead</a>.', true);
  }

  function buildBody(formEl, keys) {
    var out = { honeypot: '' };
    keys.forEach(function (k) {
      var el = formEl.querySelector('[name="' + k + '"]');
      out[k] = el ? el.value.trim() : '';
    });
    out.honeypot = (formEl.querySelector('[name="company_website"]') || {}).value || '';
    return out;
  }

  /* 11. Contact Consultation Form ------------------------------------------- */
  var cForm = document.getElementById('consultation-form');
  var cStatus = document.getElementById('c-status');
  var cWhatsApp = document.getElementById('c-whatsapp-btn');

  if (cForm) {
    cForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var submitBtn = cForm.querySelector('button[type="submit"]');
      var data = buildBody(cForm, ['name', 'email', 'phone', 'practice', 'subject', 'message']);
      data.type = 'consult';

      if (!data.name || !data.email || !data.subject || !data.message) {
        setStatus(cStatus, 'Please complete all required fields.', true);
        return;
      }

      setSubmitting(cForm, submitBtn, true, 'Sending…');
      setStatus(cStatus, '');

      fetch('/api/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, body: j }; }); })
        .then(function (res) {
          if (res.ok) {
            cForm.reset();
            setStatus(cStatus,
              '<span class="text-cyan-deep font-bold">Sent.</span> Your message is now with our team at <strong>admin@moadeassociates.com</strong> — we respond within 24 business hours.');
          } else {
            mailtoFallback(cStatus, 'admin@moadeassociates.com',
              '[Consultation Request] ' + data.subject,
              'Name: ' + data.name + '\nEmail: ' + data.email + '\nPhone: ' + data.phone + '\n\n' + data.message);
          }
        })
        .catch(function () {
          mailtoFallback(cStatus, 'admin@moadeassociates.com',
            '[Consultation Request] ' + data.subject,
            'Name: ' + data.name + '\nEmail: ' + data.email + '\nPhone: ' + data.phone + '\n\n' + data.message);
        })
        .finally(function () { setSubmitting(cForm, submitBtn, false); });
    });
  }

  if (cWhatsApp) {
    cWhatsApp.addEventListener('click', function () {
      var name = field('c-name') || 'Prospective Client';
      var practice = field('c-practice') || 'legal advisory services';
      var message = field('c-message') || 'I would like to inquire about legal advisory services.';
      var text = 'Hello MOADE Associates, my name is ' + name + '. I am interested in ' + practice + ':\n\n' + message;
      window.open('https://wa.me/2348153380312?text=' + encodeURIComponent(text), '_blank');
    });
  }

  /* 12. Speak to a Lawyer Modal Form ---------------------------------------- */
  var spkForm = document.getElementById('speak-modal-form');
  var spkStatus = document.getElementById('spk-status');
  var spkWhatsApp = document.getElementById('spk-whatsapp-btn');

  if (spkForm) {
    spkForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var submitBtn = spkForm.querySelector('button[type="submit"]');
      var data = buildBody(spkForm, ['name', 'email', 'phone', 'practice', 'subject', 'body']);
      data.type = 'speak';

      if (!data.name || !data.email || !data.subject || !data.body) {
        setStatus(spkStatus, 'Please fill out your name, email, subject, and matter details.', true);
        return;
      }

      setSubmitting(spkForm, submitBtn, true, 'Sending…');
      setStatus(spkStatus, '');

      fetch('/api/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, body: j }; }); })
        .then(function (res) {
          if (res.ok) {
            spkForm.reset();
            setStatus(spkStatus,
              '<span class="text-cyan-deep font-bold">Sent.</span> Your request is with our managing counsel at <strong>admin@moadeassociates.com</strong> — a member of the team will reach out promptly.');
          } else {
            mailtoFallback(spkStatus, 'admin@moadeassociates.com',
              '[Speak to a Lawyer] ' + data.subject,
              'From: ' + data.name + ' (' + data.email + ')\nPhone: ' + data.phone + '\n\nSubject: ' + data.subject + '\n\n' + data.body);
          }
        })
        .catch(function () {
          mailtoFallback(spkStatus, 'admin@moadeassociates.com',
            '[Speak to a Lawyer] ' + data.subject,
            'From: ' + data.name + ' (' + data.email + ')\nPhone: ' + data.phone + '\n\nSubject: ' + data.subject + '\n\n' + data.body);
        })
        .finally(function () { setSubmitting(spkForm, submitBtn, false); });
    });
  }

  if (spkWhatsApp) {
    spkWhatsApp.addEventListener('click', function () {
      var name = field('spk-name') || 'Client';
      var subject = field('spk-subject') || 'Consultation Inquiry';
      var text = 'Hello MOADE Associates, this is ' + name + ' regarding: ' + subject + '. I would like to speak with a lawyer.';
      window.open('https://wa.me/2348153380312?text=' + encodeURIComponent(text), '_blank');
    });
  }

  /* 13. Application for Employment (Join Us) Form --------------------------- */
  var empForm = document.getElementById('employment-form');
  var empStatus = document.getElementById('emp-status');

  if (empForm) {
    empForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var submitBtn = empForm.querySelector('button[type="submit"]');
      var resumeInput = document.getElementById('emp-resume');
      var data = buildBody(empForm, ['firstName', 'lastName', 'email', 'phone', 'address', 'position', 'notes']);
      data.type = 'employment';

      if (!data.firstName || !data.lastName || !data.email || !data.phone || !data.address || !data.position) {
        setStatus(empStatus, 'Please complete all required candidate details.', true);
        return;
      }

      setSubmitting(empForm, submitBtn, true, 'Uploading & sending…');
      setStatus(empStatus, '');

      readAttachment(resumeInput).then(function (attachment) {
        if (attachment && attachment.error) {
          setStatus(empStatus, attachment.error, true);
          setSubmitting(empForm, submitBtn, false);
          return;
        }
        data.attachment = attachment;

        return fetch('/api/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        })
          .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, body: j }; }); })
          .then(function (res) {
            if (res.ok) {
              empForm.reset();
              setStatus(empStatus,
                '<span class="text-cyan-deep font-bold">Application submitted.</span> Thank you — your details' +
                (attachment ? ' and CV ' + attachment.filename : '') +
                ' are now with our recruitment team at <strong>eamoade@gmail.com</strong>.');
            } else if (res.body && res.body.message && res.body.message.indexOf('3 MB') !== -1) {
              setStatus(empStatus, res.body.message, true);
            } else {
              mailtoFallback(empStatus, 'eamoade@gmail.com',
                'Application for Employment — ' + data.firstName + ' ' + data.lastName,
                'Position: ' + data.position + '\nEmail: ' + data.email + '\nPhone: ' + data.phone + '\nPlease find my CV attached to this email.');
            }
          });
      })
        .catch(function () {
          mailtoFallback(empStatus, 'eamoade@gmail.com',
            'Application for Employment — ' + data.firstName + ' ' + data.lastName,
            'Position: ' + data.position + '\nEmail: ' + data.email + '\nPhone: ' + data.phone + '\nPlease find my CV attached to this email.');
        })
        .finally(function () { setSubmitting(empForm, submitBtn, false); });
    });
  }
})();
