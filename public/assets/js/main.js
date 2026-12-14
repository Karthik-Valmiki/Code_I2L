(function () {
  var menuBtn = document.getElementById('mobile-menu-btn');
  var mobileMenu = document.getElementById('mobile-menu');
  var form = document.getElementById('whatsapp-form');
  var serviceSelect = document.getElementById('service-select');
  var enlargePortal = document.getElementById('enlarge-portal');
  var enlargeStage = document.querySelector('.enlarge-stage');
  var zoomEls = Array.prototype.slice.call(document.querySelectorAll('.scroll-zoom'));
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.desktop-nav .nav-link'));
  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ========================================================================
     1. Smooth Scroll Effects (Screen-Enlarging Portal & Zig-Zag Zoom)
     ======================================================================== */

  var currentEnlarge = 0;
  var zoomState = zoomEls.map(function () { return 0.5; });
  var scrollLoopActive = false;

  function updateScrollEffects() {
    var vh = window.innerHeight || 1;

    if (navLinks.length) {
      var activeSectionId = '';
      ['services', 'process', 'faq', 'contact'].forEach(function (id) {
        var sec = document.getElementById(id);
        if (sec) {
          var r = sec.getBoundingClientRect();
          if (r.top <= vh * 0.45 && r.bottom > 80) {
            activeSectionId = id;
          }
        }
      });
      navLinks.forEach(function (link) {
        var href = link.getAttribute('href') || '';
        link.classList.toggle('is-active', href === '#' + activeSectionId);
      });
    }

    if (prefersReducedMotion) return false;

    var needsMoreFrames = false;

    if (enlargePortal && enlargeStage) {
      var sr = enlargeStage.getBoundingClientRect();
      var targetEnlarge = Math.min(1, Math.max(0, (vh - sr.top) / (vh * 0.72)));
      currentEnlarge += (targetEnlarge - currentEnlarge) * 0.14;
      if (Math.abs(targetEnlarge - currentEnlarge) > 0.002) needsMoreFrames = true;
      enlargePortal.style.setProperty('--enlarge-p', currentEnlarge.toFixed(3));
    }

    for (var z = 0; z < zoomEls.length; z++) {
      var zr = zoomEls[z].getBoundingClientRect();
      var centerDist = Math.abs((zr.top + zr.height * 0.5) - vh * 0.5);
      var maxDist = vh * 0.65;
      var targetZoom = Math.min(1, Math.max(0, 1 - centerDist / maxDist));
      zoomState[z] += (targetZoom - zoomState[z]) * 0.12;
      if (Math.abs(targetZoom - zoomState[z]) > 0.002) needsMoreFrames = true;
      zoomEls[z].style.setProperty('--zoom-p', zoomState[z].toFixed(3));
    }

    return needsMoreFrames;
  }

  function runScrollLoop() {
    var cont = updateScrollEffects();
    if (cont) {
      window.requestAnimationFrame(runScrollLoop);
    } else {
      scrollLoopActive = false;
    }
  }

  function triggerScrollLoop() {
    if (!scrollLoopActive) {
      scrollLoopActive = true;
      window.requestAnimationFrame(runScrollLoop);
    }
  }

  updateScrollEffects();
  window.addEventListener('scroll', triggerScrollLoop, { passive: true });
  window.addEventListener('resize', triggerScrollLoop);

  if ('IntersectionObserver' in window) {
    var viewObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in-view');
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('section').forEach(function (sec) {
      viewObs.observe(sec);
    });
  }

  /* ========================================================================
     2. Kinetic Typewriter Transitions
     ======================================================================== */

  function initTypewriter(el, words, typeMs, deleteMs, pauseMs) {
    if (!el || !words || !words.length || prefersReducedMotion) return;
    var wordIdx = 0;
    var charIdx = words[0].length;
    var deleting = true;

    function tick() {
      var current = words[wordIdx];
      if (deleting) {
        charIdx--;
        el.textContent = current.slice(0, Math.max(0, charIdx));
        if (charIdx <= 0) {
          deleting = false;
          wordIdx = (wordIdx + 1) % words.length;
          window.setTimeout(tick, 90);
          return;
        }
        window.setTimeout(tick, deleteMs);
      } else {
        charIdx++;
        el.textContent = current.slice(0, charIdx);
        if (charIdx >= current.length) {
          deleting = true;
          window.setTimeout(tick, pauseMs);
          return;
        }
        window.setTimeout(tick, typeMs);
      }
    }

    window.setTimeout(tick, pauseMs);
  }

  initTypewriter(document.getElementById('hero-typed'), ['CONVERT', 'SCALE', 'STAND OUT', 'SELL'], 68, 34, 1850);
  initTypewriter(document.getElementById('contact-typed'), ['idea', 'sketch', 'vision', 'concept'], 90, 50, 2100);

  /* ========================================================================
     4. Mobile Navigation Drawer
     ======================================================================== */

  if (menuBtn && mobileMenu) {
    function closeMobileMenu() {
      mobileMenu.setAttribute('hidden', '');
      menuBtn.setAttribute('aria-expanded', 'false');
    }

    menuBtn.addEventListener('click', function () {
      var isHidden = mobileMenu.hasAttribute('hidden');
      if (isHidden) {
        mobileMenu.removeAttribute('hidden');
        menuBtn.setAttribute('aria-expanded', 'true');
      } else {
        closeMobileMenu();
      }
    });

    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMobileMenu);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !mobileMenu.hasAttribute('hidden')) {
        closeMobileMenu();
        menuBtn.focus();
      }
    });
  }

  /* ========================================================================
     5. Copy-to-Clipboard & WhatsApp Brief Form
     ======================================================================== */

  document.querySelectorAll('.copy-btn[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var value = btn.getAttribute('data-copy');
      if (!value || !navigator.clipboard) return;
      navigator.clipboard.writeText(value).then(function () {
        var original = btn.textContent;
        btn.textContent = 'Copied';
        btn.classList.add('is-copied');
        window.setTimeout(function () {
          btn.textContent = original;
          btn.classList.remove('is-copied');
        }, 1600);
      });
    });
  });

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('name').value.trim();
      var phone = document.getElementById('phone').value.trim();
      var email = document.getElementById('email').value.trim();
      var service = serviceSelect ? serviceSelect.value : '';
      var message = document.getElementById('message').value.trim();

      var text =
        'Hi CODE I2L!%0AName: ' + encodeURIComponent(name) +
        '%0APhone: ' + encodeURIComponent(phone) +
        (email ? '%0AEmail: ' + encodeURIComponent(email) : '') +
        (service ? '%0AService: ' + encodeURIComponent(service) : '') +
        '%0AMessage: ' + encodeURIComponent(message);

      window.open('https://wa.me/919347325305?text=' + text, '_blank', 'noopener,noreferrer');
    });
  }
})();
