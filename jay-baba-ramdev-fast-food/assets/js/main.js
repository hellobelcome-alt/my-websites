/* ==========================================================================
   Jay Baba ramdev fast-food — Interactive Scripts
   ========================================================================== */

(function () {
  'use strict';

  /* 1. Sticky Header & Mobile Navigation */
  const header = document.querySelector('.site-header');
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');

  if (header) {
    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* 2. Scroll Reveal (respects prefers-reduced-motion) */
  const revealEls = document.querySelectorAll('.reveal');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (revealEls.length) {
    if (prefersReduced || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-visible'));
    } else {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
      );
      revealEls.forEach((el) => observer.observe(el));
    }
  }

  /* 3. Menu Filter & Live Search (menu.html) */
  const menuGrid = document.getElementById('menu-grid');
  if (menuGrid) {
    const filterButtons = document.querySelectorAll('.filter-btn[data-category]');
    const searchInput = document.getElementById('menu-search');
    const menuItems = Array.from(menuGrid.querySelectorAll('.menu-item'));
    const emptyState = document.getElementById('menu-empty');
    const countLabel = document.getElementById('menu-count');

    let activeCategory = 'all';

    const applyMenuFilter = () => {
      const query = (searchInput ? searchInput.value : '').trim().toLowerCase();
      let visibleCount = 0;

      menuItems.forEach((item) => {
        const cat = item.getAttribute('data-category') || '';
        const text = item.textContent.toLowerCase();
        const matchesCat = activeCategory === 'all' || cat === activeCategory;
        const matchesQuery = !query || text.includes(query);

        const show = matchesCat && matchesQuery;
        item.classList.toggle('is-hidden', !show);
        if (show) visibleCount++;
      });

      if (emptyState) {
        emptyState.classList.toggle('is-visible', visibleCount === 0);
      }
      if (countLabel) {
        countLabel.textContent = `${visibleCount} item${visibleCount === 1 ? '' : 's'} shown`;
      }
    };

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterButtons.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        activeCategory = btn.getAttribute('data-category') || 'all';
        applyMenuFilter();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', applyMenuFilter);
    }

    menuGrid.querySelectorAll('[data-inquire-item]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const itemName = btn.getAttribute('data-inquire-item');
        try {
          sessionStorage.setItem(
            'jbrff_prefill',
            JSON.stringify({
              inquiryType: 'Bulk / Menu Quotation',
              headcount: '50-100',
              message: `Requesting quotation & daily canteen availability for: ${itemName}.`
            })
          );
        } catch (e) {
          /* ignore storage errors */
        }
        window.location.href = `contact.html?item=${encodeURIComponent(itemName)}`;
      });
    });

    applyMenuFilter();
  }

  /* 4. Canteen Headcount Estimator (catering.html) */
  const estimatorForm = document.getElementById('canteen-estimator');
  if (estimatorForm) {
    const headcountRange = document.getElementById('est-headcount-range');
    const headcountInput = document.getElementById('est-headcount');
    const facilitySelect = document.getElementById('est-facility');
    const daysSelect = document.getElementById('est-days');
    const shiftCheckboxes = estimatorForm.querySelectorAll('input[name="shifts"]');

    const outDailyPlates = document.getElementById('out-daily-plates');
    const outMonthlyPlates = document.getElementById('out-monthly-plates');
    const outShiftsSummary = document.getElementById('out-shifts-summary');
    const outTeamTier = document.getElementById('out-team-tier');
    const outBudgetRange = document.getElementById('out-budget-range');
    const prepareInquiryBtn = document.getElementById('prepare-contract-btn');

    let latestEstimateSummary = '';

    const shiftRates = {
      'Morning Breakfast & Tea': 45,
      'Midday Lunch Thali': 95,
      'Evening Snacks & Chai': 40,
      'Dinner / Night Shift Meal': 90
    };

    const updateEstimate = () => {
      const headcount = Math.max(20, Math.min(2000, parseInt(headcountInput.value, 10) || 100));
      const days = parseInt(daysSelect.value, 10) || 26;
      const facility = facilitySelect.value;

      const selectedShifts = [];
      let dailyPerPersonCost = 0;

      shiftCheckboxes.forEach((cb) => {
        if (cb.checked) {
          selectedShifts.push(cb.value);
          dailyPerPersonCost += shiftRates[cb.value] || 60;
        }
      });

      const shiftMultiplier = Math.max(1, selectedShifts.length);
      const dailyPlates = headcount * shiftMultiplier;
      const monthlyPlates = dailyPlates * days;

      let teamTier = '3-Member Kitchen & Service Unit';
      if (dailyPlates >= 250 && dailyPlates < 700) {
        teamTier = '6-Member Dedicated Canteen Crew + Supervisor';
      } else if (dailyPlates >= 700) {
        teamTier = '10+ Full-Scale Industrial Kitchen Team & Hygiene Lead';
      }

      const estMonthlyCostLow = Math.round(headcount * (dailyPerPersonCost || 95) * days * 0.92);
      const estMonthlyCostHigh = Math.round(headcount * (dailyPerPersonCost || 95) * days * 1.06);

      const formatINR = (num) =>
        '₹' + num.toLocaleString('en-IN');

      outDailyPlates.textContent = `${dailyPlates.toLocaleString('en-IN')} servings / day`;
      outMonthlyPlates.textContent = `${monthlyPlates.toLocaleString('en-IN')} servings / mo`;
      outShiftsSummary.textContent = selectedShifts.length
        ? selectedShifts.join(', ')
        : 'Select at least 1 shift';
      outTeamTier.textContent = teamTier;
      outBudgetRange.textContent = selectedShifts.length
        ? `${formatINR(estMonthlyCostLow)} – ${formatINR(estMonthlyCostHigh)}`
        : '₹0';

      latestEstimateSummary =
        `Canteen Concession Inquiry (${facility})\n` +
        `- Estimated Headcount: ${headcount} personnel/students\n` +
        `- Operating Schedule: ${days} days/month\n` +
        `- Meal Shifts: ${selectedShifts.length ? selectedShifts.join(', ') : 'Midday Lunch Thali'}\n` +
        `- Projected Daily Volume: ${dailyPlates.toLocaleString('en-IN')} servings/day (${monthlyPlates.toLocaleString('en-IN')}/month)\n` +
        `- Indicative Monthly Contract Range: ${formatINR(estMonthlyCostLow)} – ${formatINR(estMonthlyCostHigh)}`;
    };

    headcountRange.addEventListener('input', () => {
      headcountInput.value = headcountRange.value;
      updateEstimate();
    });

    headcountInput.addEventListener('input', () => {
      const val = Math.max(20, Math.min(2000, parseInt(headcountInput.value, 10) || 20));
      headcountRange.value = val;
      updateEstimate();
    });

    facilitySelect.addEventListener('change', updateEstimate);
    daysSelect.addEventListener('change', updateEstimate);
    shiftCheckboxes.forEach((cb) => cb.addEventListener('change', updateEstimate));

    if (prepareInquiryBtn) {
      prepareInquiryBtn.addEventListener('click', () => {
        updateEstimate();
        const headcountVal = headcountInput.value;
        try {
          sessionStorage.setItem(
            'jbrff_prefill',
            JSON.stringify({
              inquiryType: 'Institutional Canteen Concession (NIC 56292)',
              headcount: headcountVal,
              message: latestEstimateSummary
            })
          );
        } catch (e) {
          /* ignore storage errors */
        }
        window.location.href = 'contact.html?source=estimator';
      });
    }

    updateEstimate();
  }

  /* 5. Contact Form Pre-fill & Validation (contact.html) */
  const contactForm = document.getElementById('canteen-contact-form');
  if (contactForm) {
    const nameEl = document.getElementById('contact-name');
    const orgEl = document.getElementById('contact-org');
    const emailEl = document.getElementById('contact-email');
    const phoneEl = document.getElementById('contact-phone');
    const typeEl = document.getElementById('contact-type');
    const headcountEl = document.getElementById('contact-headcount');
    const messageEl = document.getElementById('contact-message');
    const statusBox = document.getElementById('contact-status');
    const statusText = document.getElementById('contact-status-text');
    const mailtoFallback = document.getElementById('mailto-fallback-link');

    // Apply pre-fill from sessionStorage or URL params
    const params = new URLSearchParams(window.location.search);
    const itemParam = params.get('item');
    if (itemParam && messageEl && !messageEl.value) {
      messageEl.value = `Requesting quotation & daily canteen availability for: ${itemParam}.`;
    }

    try {
      const saved = sessionStorage.getItem('jbrff_prefill');
      if (saved) {
        const data = JSON.parse(saved);
        if (data.inquiryType && typeEl) {
          Array.from(typeEl.options).forEach((opt) => {
            if (opt.value === data.inquiryType) typeEl.value = data.inquiryType;
          });
        }
        if (data.headcount && headcountEl) headcountEl.value = data.headcount;
        if (data.message && messageEl) messageEl.value = data.message;
        sessionStorage.removeItem('jbrff_prefill');
      }
    } catch (e) {
      /* ignore storage errors */
    }

    const setError = (input, hasErr) => {
      const group = input.closest('.form-group');
      if (group) group.classList.toggle('has-error', hasErr);
    };

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;

      if (!nameEl.value.trim() || nameEl.value.trim().length < 2) {
        setError(nameEl, true);
        valid = false;
      } else {
        setError(nameEl, false);
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(emailEl.value.trim())) {
        setError(emailEl, true);
        valid = false;
      } else {
        setError(emailEl, false);
      }

      if (!messageEl.value.trim() || messageEl.value.trim().length < 10) {
        setError(messageEl, true);
        valid = false;
      } else {
        setError(messageEl, false);
      }

      if (!valid) return;

      const subject = encodeURIComponent(
        `[${typeEl.value}] Inquiry from ${nameEl.value.trim()}${orgEl.value.trim() ? ' — ' + orgEl.value.trim() : ''}`
      );
      const bodyLines = [
        `Name: ${nameEl.value.trim()}`,
        `Organization / Campus: ${orgEl.value.trim() || 'Individual / Walk-in'}`,
        `Email: ${emailEl.value.trim()}`,
        `Contact Phone (Caller): ${phoneEl.value.trim() || 'Not specified'}`,
        `Inquiry Category: ${typeEl.value}`,
        `Approx. Headcount: ${headcountEl.value.trim() || 'Not specified'}`,
        '',
        'Details:',
        messageEl.value.trim()
      ];
      const mailtoHref = `mailto:Mayadevi777@gmail.com?subject=${subject}&body=${encodeURIComponent(bodyLines.join('\n'))}`;

      if (mailtoFallback) {
        mailtoFallback.setAttribute('href', mailtoHref);
      }
      if (statusText) {
        statusText.textContent = `Thank you, ${nameEl.value.trim()}. Your ${typeEl.value.toLowerCase()} inquiry has been prepared for Jay Baba ramdev fast-food (Sola Bridge, Ahmedabad). Click "Open in Email App" below to dispatch directly to Mayadevi777@gmail.com.`;
      }
      if (statusBox) {
        statusBox.classList.add('is-visible');
        statusBox.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'nearest' });
      }
    });
  }
})();
