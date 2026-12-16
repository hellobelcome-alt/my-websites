/* BHAVANI INDUCTION MOTORS — Interactive Engineering & Catalog Script */
(function () {
  'use strict';

  // 1. Sticky Header
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // 2. Mobile Nav Drawer
  var navToggle = document.getElementById('navToggle');
  var mainNav = document.getElementById('mainNav');
  if (navToggle && mainNav) {
    navToggle.addEventListener('click', function () {
      var expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      mainNav.classList.toggle('is-open');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mainNav.classList.contains('is-open')) {
        mainNav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // 3. Scroll Reveal
  var revealEls = document.querySelectorAll('.reveal');
  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (revealEls.length) {
    if (prefersReduced || !('IntersectionObserver' in window)) {
      revealEls.forEach(function (el) { el.classList.add('is-visible'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 });
      revealEls.forEach(function (el) { io.observe(el); });
    }
  }

  // 4. Motor Catalog Filter & Search
  var filterBtns = document.querySelectorAll('.filter-btn[data-category]');
  var searchInput = document.getElementById('motorSearch');
  var motorCards = document.querySelectorAll('.motor-card[data-category]');
  var emptyState = document.getElementById('motorEmpty');
  var countEl = document.getElementById('motorCount');

  if (motorCards.length) {
    var activeCat = 'all';
    var applyMotorFilter = function () {
      var q = (searchInput ? searchInput.value : '').trim().toLowerCase();
      var visible = 0;

      motorCards.forEach(function (card) {
        var cat = card.getAttribute('data-category');
        var txt = (card.textContent || '').toLowerCase();
        var okCat = activeCat === 'all' || cat === activeCat;
        var okTxt = !q || txt.indexOf(q) !== -1;

        if (okCat && okTxt) {
          card.style.display = 'flex';
          visible += 1;
        } else {
          card.style.display = 'none';
        }
      });

      if (countEl) countEl.textContent = 'Showing ' + visible + ' of ' + motorCards.length + ' motor series';
      if (emptyState) emptyState.style.display = visible === 0 ? 'block' : 'none';
    };

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        filterBtns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        activeCat = btn.getAttribute('data-category');
        applyMotorFilter();
      });
    });

    if (searchInput) searchInput.addEventListener('input', applyMotorFilter);

    var urlCat = new URLSearchParams(window.location.search).get('cat');
    if (urlCat) {
      filterBtns.forEach(function (btn) {
        if (btn.getAttribute('data-category') === urlCat) {
          filterBtns.forEach(function (b) { b.classList.remove('active'); });
          btn.classList.add('active');
          activeCat = urlCat;
        }
      });
    }
    applyMotorFilter();
  }

  // 5. Interactive Motor Power / RPM Spec Helper (kW <-> HP + Mounting/Pole)
  var kwInput = document.getElementById('specKw');
  var hpInput = document.getElementById('specHp');
  var poleSelect = document.getElementById('specPole');
  var mountSelect = document.getElementById('specMount');
  var outRpm = document.getElementById('outRpm');
  var outTorque = document.getElementById('outTorque');
  var outCurrent = document.getElementById('outCurrent');
  var outFrame = document.getElementById('outFrame');
  var helperQuoteLink = document.getElementById('helperQuoteLink');

  if (kwInput && hpInput && poleSelect && mountSelect) {
    var suggestFrame = function (kw) {
      if (kw <= 0.75) return 'IEC 71 / 80';
      if (kw <= 1.5) return 'IEC 90S / 90L';
      if (kw <= 3.7) return 'IEC 100L / 112M';
      if (kw <= 7.5) return 'IEC 132S / 132M';
      if (kw <= 15) return 'IEC 160M / 160L';
      if (kw <= 22) return 'IEC 180M / 180L';
      return 'IEC 200L+';
    };

    var updateHelper = function (source) {
      var kw, hp;
      if (source === 'hp') {
        hp = Math.max(0.25, parseFloat(hpInput.value) || 0.5);
        kw = hp * 0.7457;
        kwInput.value = kw.toFixed(2);
      } else {
        kw = Math.max(0.18, parseFloat(kwInput.value) || 0.37);
        hp = kw / 0.7457;
        hpInput.value = hp.toFixed(2);
      }

      var poles = parseInt(poleSelect.value, 10) || 4;
      var rpmMap = { 2: 2880, 4: 1440, 6: 960, 8: 720 };
      var rpm = rpmMap[poles] || 1440;
      var mount = mountSelect.value;

      // Torque (Nm) = 9550 * kW / RPM
      var torque = (9550 * kw) / rpm;
      // Approx 3-phase 415V FLC (assuming pf 0.84, eff 0.87)
      var amps = (kw * 1000) / (1.732 * 415 * 0.84 * 0.87);

      if (outRpm) outRpm.textContent = rpm + ' RPM (' + poles + '-Pole)';
      if (outTorque) outTorque.textContent = torque.toFixed(1) + ' Nm';
      if (outCurrent) outCurrent.textContent = '~' + amps.toFixed(1) + ' A @ 415V';
      if (outFrame) outFrame.textContent = suggestFrame(kw) + ' (' + mount + ')';

      if (helperQuoteLink) {
        var specSummary = kw.toFixed(2) + ' kW (' + hp.toFixed(1) + ' HP), ' + poles + '-Pole ' + rpm + ' RPM, ' + mount;
        helperQuoteLink.href = 'contact.html?product=' + encodeURIComponent(specSummary);
      }
    };

    kwInput.addEventListener('input', function () { updateHelper('kw'); });
    hpInput.addEventListener('input', function () { updateHelper('hp'); });
    poleSelect.addEventListener('change', function () { updateHelper('kw'); });
    mountSelect.addEventListener('change', function () { updateHelper('kw'); });
    updateHelper('kw');
  }

  // 6. Contact Form Pre-fill & Validation
  var quoteForm = document.getElementById('motorQuoteForm');
  var motorField = document.getElementById('motorModel');

  if (motorField) {
    var req = new URLSearchParams(window.location.search).get('product');
    if (req) {
      var found = false;
      for (var i = 0; i < motorField.options.length; i += 1) {
        if (motorField.options[i].value.toLowerCase() === req.toLowerCase()) {
          motorField.selectedIndex = i;
          found = true;
          break;
        }
      }
      if (!found) {
        var opt = document.createElement('option');
        opt.value = req;
        opt.textContent = req;
        motorField.appendChild(opt);
        motorField.value = req;
      }
    }
  }

  if (quoteForm) {
    var confirmBox = document.getElementById('quoteConfirmation');
    var mailtoLink = document.getElementById('quoteMailto');
    var refEl = document.getElementById('quoteRefCode');

    quoteForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      ['buyerName', 'buyerCompany', 'buyerEmail', 'motorModel', 'motorQty'].forEach(function (id) {
        var inp = document.getElementById(id);
        if (!inp) return;
        var grp = inp.closest('.form-group');
        var v = (inp.value || '').trim();
        var validEmail = id !== 'buyerEmail' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
        if (!v || !validEmail) {
          ok = false;
          if (grp) grp.classList.add('has-error');
        } else {
          if (grp) grp.classList.remove('has-error');
        }
      });

      if (!ok) return;

      var refCode = 'BIM-' + new Date().getFullYear() + '-' + String(Math.floor(1000 + Math.random() * 9000));
      if (refEl) refEl.textContent = refCode;

      var name = document.getElementById('buyerName').value.trim();
      var comp = document.getElementById('buyerCompany').value.trim();
      var email = document.getElementById('buyerEmail').value.trim();
      var model = document.getElementById('motorModel').value.trim();
      var qty = document.getElementById('motorQty').value.trim();
      var mount = document.getElementById('motorMounting') ? document.getElementById('motorMounting').value : 'Standard B3 Foot';
      var notes = document.getElementById('buyerNotes') ? document.getElementById('buyerNotes').value.trim() : '';

      var subject = encodeURIComponent('[' + refCode + '] Motor Quote Request: ' + model + ' — ' + comp);
      var body = [
        'Inquiry Reference: ' + refCode,
        'Contact Person: ' + name,
        'Organization: ' + comp,
        'Email: ' + email,
        'Motor Specification: ' + model,
        'Mounting / Frame: ' + mount,
        'Quantity Required: ' + qty,
        'Application Notes: ' + (notes || 'N/A')
      ].join('\n');

      if (mailtoLink) {
        mailtoLink.href = 'mailto:sunilbarot62@gmail.com?subject=' + subject + '&body=' + encodeURIComponent(body);
      }

      if (confirmBox) {
        confirmBox.classList.add('is-visible');
        confirmBox.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'nearest' });
      }
    });
  }
})();
