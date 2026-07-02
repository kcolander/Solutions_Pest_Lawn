/* Solutions Pest & Lawn — shared behavior */
(function () {
  'use strict';

  /* ---------------- Mobile nav ---------------- */
  var navToggle = document.querySelector('.nav-toggle');
  var mainNav = document.querySelector('.main-nav');
  if (navToggle && mainNav) {
    navToggle.addEventListener('click', function () {
      var open = mainNav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.querySelector('.icon-menu').style.display = open ? 'none' : 'block';
      navToggle.querySelector('.icon-close').style.display = open ? 'block' : 'none';
      document.body.style.overflow = open ? 'hidden' : '';
    });
    mainNav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A' && mainNav.classList.contains('open')) navToggle.click();
    });
  }

  /* Mark current page in nav (works with .html paths locally and clean URLs on Vercel) */
  var here = (location.pathname.split('/').pop() || 'index').replace(/\.html$/, '');
  document.querySelectorAll('.main-nav a:not(.nav-cta)').forEach(function (a) {
    var href = (a.getAttribute('href') || '').split('#')[0].replace(/\.html$/, '');
    if (href && href === here) a.setAttribute('aria-current', 'page');
  });

  /* ---------------- Reveal on scroll ---------------- */
  if ('IntersectionObserver' in window) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); ro.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    document.querySelectorAll('.reveal').forEach(function (el) { ro.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------------- Toast ---------------- */
  function toast(msg) {
    var t = document.querySelector('.toast');
    if (!t) {
      t = document.createElement('div');
      t.className = 'toast';
      t.setAttribute('role', 'status');
      document.body.appendChild(t);
    }
    t.textContent = msg;
    requestAnimationFrame(function () { t.classList.add('show'); });
    clearTimeout(t._timer);
    t._timer = setTimeout(function () { t.classList.remove('show'); }, 3800);
  }
  window.splToast = toast;

  /* ---------------- Lead storage (demo) ---------------- */
  function saveLead(data) {
    try {
      var leads = JSON.parse(localStorage.getItem('spl_leads') || '[]');
      data.ts = new Date().toISOString();
      data.page = location.pathname;
      leads.push(data);
      localStorage.setItem('spl_leads', JSON.stringify(leads));
    } catch (e) { /* storage unavailable — demo only */ }
  }

  /* ---------------- Google Maps address zoom ----------------
     Preserves the current site's "enter your address, see it on the map"
     behavior using the keyless Google Maps embed. */
  function mapSrcFor(query) {
    /* Keyless Google Maps search embed — zooms to the queried address/place */
    return 'https://www.google.com/maps/embed?pb=!1m2!2m1!1s' + encodeURIComponent(query);
  }
  window.splMapSrcFor = mapSrcFor;

  /* ---------------- Custom plan flow (hero + plan pages) ----------------
     Step 1: address -> map zooms to property (existing functionality, kept)
     Step 2: phone OR email -> lead captured, no account required (new) */
  document.querySelectorAll('[data-plan-flow]').forEach(function (flow) {
    var addressForm = flow.querySelector('[data-plan-address]');
    var contactForm = flow.querySelector('[data-plan-contact]');
    var mapWrap = flow.querySelector('[data-plan-map]');
    var steps = flow.querySelectorAll('.plan-steps .ps');
    var addressVal = '';

    function setStep(n) {
      steps.forEach(function (s, i) { s.classList.toggle('active', i < n); });
    }
    setStep(1);

    if (addressForm) {
      addressForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var input = addressForm.querySelector('input');
        var err = addressForm.querySelector('.field-error');
        var val = (input.value || '').trim();
        if (val.length < 5) {
          input.classList.add('invalid');
          if (err) { err.textContent = 'Please enter your full street address.'; err.classList.add('show'); }
          input.focus();
          return;
        }
        input.classList.remove('invalid');
        if (err) err.classList.remove('show');
        addressVal = val;

        if (mapWrap) {
          var iframe = mapWrap.querySelector('iframe');
          if (!iframe) {
            iframe = document.createElement('iframe');
            iframe.title = 'Map of your property';
            iframe.loading = 'lazy';
            iframe.referrerPolicy = 'no-referrer-when-downgrade';
            mapWrap.innerHTML = '';
            mapWrap.appendChild(iframe);
          }
          iframe.src = mapSrcFor(val);
          mapWrap.hidden = false;
        }
        addressForm.hidden = true;
        if (contactForm) {
          contactForm.hidden = false;
          var first = contactForm.querySelector('input');
          if (first) first.focus();
        }
        setStep(2);
        var heading = flow.querySelector('[data-plan-heading]');
        var sub = flow.querySelector('[data-plan-sub]');
        if (heading) heading.textContent = 'Found it! Where should we send your free plan?';
        if (sub) sub.textContent = 'Enter your phone or email — no account needed. A local pro will build your custom pest & lawn plan.';
      });
    }

    if (contactForm) {
      contactForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var input = contactForm.querySelector('input[name="contact"]');
        var err = contactForm.querySelector('.field-error');
        var val = (input.value || '').trim();
        var isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
        var digits = val.replace(/\D/g, '');
        var isPhone = digits.length === 10 || (digits.length === 11 && digits.charAt(0) === '1');
        if (!isEmail && !isPhone) {
          input.classList.add('invalid');
          if (err) { err.textContent = 'Enter a valid mobile number or email address.'; err.classList.add('show'); }
          input.focus();
          return;
        }
        input.classList.remove('invalid');
        if (err) err.classList.remove('show');
        saveLead({ type: 'custom-plan', address: addressVal, contact: val, method: isEmail ? 'email' : 'phone' });
        setStep(3);
        contactForm.hidden = true;
        var success = flow.querySelector('[data-plan-success]');
        if (success) {
          success.hidden = false;
          var focusEl = success.querySelector('h3, h2');
          if (focusEl) { focusEl.setAttribute('tabindex', '-1'); focusEl.focus(); }
        }
        var heading = flow.querySelector('[data-plan-heading]');
        var sub = flow.querySelector('[data-plan-sub]');
        if (heading) heading.textContent = 'You’re all set!';
        if (sub) sub.textContent = '';
        toast(isEmail ? 'Thanks! Your custom plan is on its way to your inbox.' : 'Thanks! We’ll text your custom plan shortly.');
      });
    }
  });

  /* ---------------- Location finder (locations page) ---------------- */
  var locForm = document.querySelector('[data-locator-form]');
  if (locForm) {
    var locMap = document.querySelector('[data-locator-map] iframe');
    locForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = locForm.querySelector('input');
      var val = (input.value || '').trim();
      if (!val) { input.focus(); return; }
      if (locMap) locMap.src = mapSrcFor('Solutions Pest and Lawn near ' + val);
      toast('Showing stores near “' + val + '”');
    });
  }
  document.querySelectorAll('[data-store-map]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var q = btn.getAttribute('data-store-map');
      var locMapEl = document.querySelector('[data-locator-map] iframe');
      if (locMapEl) {
        locMapEl.src = mapSrcFor(q);
        var panel = document.querySelector('[data-locator-map]');
        if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  });

  /* ---------------- Text Us widget ---------------- */
  var textUs = document.querySelector('.text-us');
  if (textUs) {
    var panel = textUs.querySelector('.text-us-panel');
    var bubble = textUs.querySelector('.text-us-bubble');
    var badge = textUs.querySelector('.tu-badge');
    var closeBtn = textUs.querySelector('.text-us-close');
    var dismissedAt = 0, autoOpened = 0;
    try {
      dismissedAt = Number(sessionStorage.getItem('spl_tu_dismissed') || 0);
      autoOpened = Number(sessionStorage.getItem('spl_tu_auto') || 0);
    } catch (e) {}

    function openPanel() {
      panel.classList.add('show');
      bubble.setAttribute('aria-expanded', 'true');
      if (badge) badge.classList.remove('show');
    }
    function closePanel(byUser) {
      panel.classList.remove('show');
      bubble.setAttribute('aria-expanded', 'false');
      if (byUser) {
        try { sessionStorage.setItem('spl_tu_dismissed', String(Date.now())); } catch (e) {}
        if (badge) badge.classList.add('show');
      }
    }
    bubble.addEventListener('click', function () {
      if (panel.classList.contains('show')) closePanel(true); else openPanel();
    });
    if (closeBtn) closeBtn.addEventListener('click', function () { closePanel(true); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && panel.classList.contains('show')) closePanel(true);
    });

    /* Auto-open shortly after load (once per session) */
    if (!dismissedAt && !autoOpened) {
      setTimeout(function () {
        openPanel();
        try { sessionStorage.setItem('spl_tu_auto', '1'); } catch (e) {}
      }, 4500);
    } else if (badge) {
      badge.classList.add('show');
    }

    /* Optional inline capture inside the widget */
    var tuForm = textUs.querySelector('[data-textus-form]');
    if (tuForm) {
      tuForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var input = tuForm.querySelector('input');
        var val = (input.value || '').trim();
        var digits = val.replace(/\D/g, '');
        if (digits.length < 10) { input.classList.add('invalid'); input.focus(); return; }
        input.classList.remove('invalid');
        saveLead({ type: 'text-us', contact: val, method: 'phone' });
        tuForm.hidden = true;
        var ok = textUs.querySelector('[data-textus-success]');
        if (ok) ok.hidden = false;
        toast('Got it! A pest & lawn expert will text you shortly.');
      });
    }
  }

  /* ---------------- Lead modal (generic CTA target) ---------------- */
  var modalOverlay = document.querySelector('[data-lead-modal]');
  if (modalOverlay) {
    var lastFocus = null;
    function openModal(topic) {
      lastFocus = document.activeElement;
      modalOverlay.classList.add('show');
      modalOverlay.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      var topicField = modalOverlay.querySelector('input[name="topic"]');
      if (topicField && topic) topicField.value = topic;
      var h = modalOverlay.querySelector('h2');
      if (h && topic) h.textContent = topic;
      /* Business-topic CTAs get neutral copy instead of the pest-flavored default */
      var isPestTopic = !topic || /pest|bug|lawn|ask|video/i.test(topic);
      var msgLabel = modalOverlay.querySelector('label[for="lm-msg"]');
      var msgField = modalOverlay.querySelector('#lm-msg');
      if (msgLabel && msgField) {
        msgLabel.textContent = isPestTopic ? "What's bugging you? (optional)" : 'How can we help? (optional)';
        msgField.placeholder = isPestTopic ? 'e.g. Small black ants in the kitchen every morning…' : 'Tell us a bit about your inquiry…';
      }
      var firstInput = modalOverlay.querySelector('.input');
      setTimeout(function () { if (firstInput) firstInput.focus(); }, 120);
    }
    function closeModal() {
      modalOverlay.classList.remove('show');
      modalOverlay.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    }
    document.querySelectorAll('[data-open-lead]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        openModal(btn.getAttribute('data-open-lead'));
      });
    });
    modalOverlay.addEventListener('click', function (e) { if (e.target === modalOverlay) closeModal(); });
    var mClose = modalOverlay.querySelector('.modal-close');
    if (mClose) mClose.addEventListener('click', closeModal);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modalOverlay.classList.contains('show')) closeModal();
    });

    var mForm = modalOverlay.querySelector('form');
    if (mForm) {
      mForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var contact = mForm.querySelector('input[name="contact"]');
        var err = mForm.querySelector('.field-error');
        var val = (contact.value || '').trim();
        var isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
        var digits = val.replace(/\D/g, '');
        var isPhone = digits.length === 10 || (digits.length === 11 && digits.charAt(0) === '1');
        if (!isEmail && !isPhone) {
          contact.classList.add('invalid');
          if (err) { err.textContent = 'Enter a valid mobile number or email address.'; err.classList.add('show'); }
          contact.focus();
          return;
        }
        var nameField = mForm.querySelector('input[name="name"]');
        var topicField = mForm.querySelector('input[name="topic"]');
        var msgField = mForm.querySelector('textarea');
        saveLead({
          type: 'advisor',
          topic: topicField ? topicField.value : '',
          name: nameField ? nameField.value : '',
          contact: val,
          method: isEmail ? 'email' : 'phone',
          message: msgField ? msgField.value : ''
        });
        mForm.hidden = true;
        var ok = modalOverlay.querySelector('.success-view');
        if (ok) ok.hidden = false;
      });
    }
  }

  /* ---------------- YouTube facades (click to load) ---------------- */
  document.querySelectorAll('.video-facade').forEach(function (btn) {
    var id = btn.getAttribute('data-yt');
    if (!id) return;
    if (!btn.style.backgroundImage) {
      btn.style.backgroundImage = 'url(https://i.ytimg.com/vi/' + id + '/hqdefault.jpg)';
    }
    btn.addEventListener('click', function () {
      var iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0';
      iframe.title = btn.querySelector('.vf-title') ? btn.querySelector('.vf-title').textContent : 'Video';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      iframe.allowFullscreen = true;
      btn.replaceWith(iframe);
    });
  });

  /* ---------------- Footer year ---------------- */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });
})();
