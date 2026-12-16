/* ==========================================================================
   SRIKARA REAL ESTATE DEVELOPERS — Interactive Scripts
   Pure Vanilla JS (ES6+)
   ========================================================================== */

(function () {
  'use strict';

  // 1. Sticky Header State
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // 2. Mobile Navigation Drawer
  const navToggle = document.querySelector('[data-nav-toggle]');
  const drawer = document.querySelector('[data-mobile-drawer]');
  const drawerClose = document.querySelector('[data-nav-close]');

  function setDrawer(open) {
    if (!drawer || !navToggle) return;
    drawer.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    navToggle.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (navToggle && drawer) {
    navToggle.addEventListener('click', () => setDrawer(true));
    if (drawerClose) drawerClose.addEventListener('click', () => setDrawer(false));
    drawer.addEventListener('click', (e) => {
      if (e.target === drawer) setDrawer(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        setDrawer(false);
      }
    });
  }

  // 3. Subtle Scroll Reveal
  const revealEls = document.querySelectorAll('.reveal');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (revealEls.length) {
    if (reducedMotion || !('IntersectionObserver' in window)) {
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
        { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
      );
      revealEls.forEach((el) => observer.observe(el));
    }
  }

  // 4. Practice & Portfolio Filter + Search (projects.html)
  const filterButtons = document.querySelectorAll('[data-filter-btn]');
  const searchInput = document.querySelector('[data-portfolio-search]');
  const projectCards = document.querySelectorAll('[data-project-card]');
  const countLabel = document.querySelector('[data-portfolio-count]');
  const emptyState = document.querySelector('[data-portfolio-empty]');
  const resetBtn = document.querySelector('[data-portfolio-reset]');

  if (projectCards.length) {
    let activeCategory = 'all';

    const params = new URLSearchParams(window.location.search);
    const initialCat = params.get('category');
    if (initialCat) {
      const matchBtn = Array.from(filterButtons).find(
        (b) => b.dataset.filterBtn.toLowerCase() === initialCat.toLowerCase()
      );
      if (matchBtn) {
        activeCategory = matchBtn.dataset.filterBtn;
        filterButtons.forEach((b) => b.classList.remove('is-active'));
        matchBtn.classList.add('is-active');
      }
    }

    const applyPortfolioFilter = () => {
      const query = (searchInput ? searchInput.value : '').trim().toLowerCase();
      let visibleCount = 0;

      projectCards.forEach((card) => {
        const cat = card.dataset.category || '';
        const text = (card.textContent || '').toLowerCase();
        const catMatch = activeCategory === 'all' || cat === activeCategory;
        const queryMatch = !query || text.includes(query);
        const show = catMatch && queryMatch;

        card.style.display = show ? '' : 'none';
        if (show) visibleCount += 1;
      });

      if (countLabel) {
        countLabel.textContent = `Showing ${visibleCount} of ${projectCards.length} practice mandates`;
      }
      if (emptyState) {
        emptyState.style.display = visibleCount === 0 ? 'block' : 'none';
      }
    };

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategory = btn.dataset.filterBtn;
        filterButtons.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        applyPortfolioFilter();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', applyPortfolioFilter);
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        activeCategory = 'all';
        if (searchInput) searchInput.value = '';
        filterButtons.forEach((b) => b.classList.toggle('is-active', b.dataset.filterBtn === 'all'));
        applyPortfolioFilter();
      });
    }

    applyPortfolioFilter();
  }

  // 5. Interactive Built-Up Area & Project Scope Estimator
  const scopeForm = document.querySelector('[data-scope-estimator]');
  if (scopeForm) {
    const areaInput = scopeForm.querySelector('#scope-area');
    const typeSelect = scopeForm.querySelector('#scope-type');
    const zoneSelect = scopeForm.querySelector('#scope-zone');
    const outTimeline = document.querySelector('[data-scope-timeline]');
    const outModel = document.querySelector('[data-scope-model]');
    const outNic = document.querySelector('[data-scope-nic]');
    const outBrief = document.querySelector('[data-scope-brief]');
    const outLink = document.querySelector('[data-scope-cta]');

    const updateScope = () => {
      const area = Math.max(1000, Math.min(250000, Number(areaInput.value) || 18000));
      const mode = typeSelect.value;
      const zone = zoneSelect.value;

      let timeline = '10 – 14 Months';
      let model = 'Turnkey / Item-Rate Civil Execution';
      let nic = 'NIC 41001 (Building Construction)';
      let brief = 'Includes structural coordination, site engineering supervision, BOQ cost control, and milestone handover.';

      if (mode === 'lease-ready') {
        const months = area > 35000 ? '4 – 6 Months' : '2 – 4 Months';
        timeline = months;
        model = 'Build-to-Suit / Leased Asset Readiness';
        nic = 'NIC 68100 (Own or Leased Property)';
        brief = 'Covers warm-shell fit-out, lease structuring, utility load planning, and long-term commercial/industrial tenancy alignment.';
      } else if (mode === 'advisory') {
        timeline = area > 40000 ? '8 – 12 Weeks' : '4 – 8 Weeks';
        model = 'Project Feasibility & Management Advisory';
        nic = 'NIC 70200 (Management Consultancy)';
        brief = 'Encompasses FSI/GDCR zoning review, development phasing, contractor bid evaluation, and cash-flow scheduling.';
      } else {
        const monthsMin = Math.max(6, Math.round(6 + area / 6000));
        const monthsMax = monthsMin + 4;
        timeline = `${monthsMin} – ${monthsMax} Months`;
        model = area >= 30000 ? 'Own-Account / Fee-Based Development' : 'Contract / Turnkey Building Execution';
        nic = 'NIC 41001 (Building Construction)';
        brief = `Phased RCC/PEB construction planning tailored for ${zone} with stage-wise quality audits and statutory compliance tracking.`;
      }

      if (outTimeline) outTimeline.textContent = timeline;
      if (outModel) outModel.textContent = model;
      if (outNic) outNic.textContent = nic;
      if (outBrief) outBrief.textContent = brief;

      if (outLink) {
        const summary = `${model} — ${area.toLocaleString('en-IN')} sq.ft (${zone}, ${nic})`;
        outLink.href = `contact.html?scope=${encodeURIComponent(summary)}`;
      }
    };

    [areaInput, typeSelect, zoneSelect].forEach((el) => {
      if (el) {
        el.addEventListener('input', updateScope);
        el.addEventListener('change', updateScope);
      }
    });
    updateScope();
  }

  // 6. Contact / Consultation Form Pre-fill & Validation (contact.html)
  const consultForm = document.querySelector('[data-consult-form]');
  if (consultForm) {
    const scopeField = consultForm.querySelector('#consult-scope');
    const urlParams = new URLSearchParams(window.location.search);
    const prefillScope = urlParams.get('scope') || urlParams.get('project');
    if (prefillScope && scopeField) {
      scopeField.value = prefillScope;
    }

    const alertBox = document.querySelector('[data-form-alert]');
    const mailtoFallback = document.querySelector('[data-mailto-fallback]');

    consultForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = consultForm.querySelector('#consult-name').value.trim();
      const org = consultForm.querySelector('#consult-org').value.trim();
      const email = consultForm.querySelector('#consult-email').value.trim();
      const scope = scopeField ? scopeField.value.trim() : '';
      const area = consultForm.querySelector('#consult-area').value.trim();
      const message = consultForm.querySelector('#consult-message').value.trim();

      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!name || !emailValid || !message) {
        if (alertBox) {
          alertBox.className = 'form-alert is-error';
          alertBox.textContent = 'Please provide your full name, a valid email address, and brief project or property details.';
        }
        return;
      }

      const subject = `Development / Advisory Consultation: ${scope || 'Real Estate & Construction'} — ${org || name}`;
      const bodyLines = [
        `Name: ${name}`,
        `Organization / Investor: ${org || 'Individual / Principal'}`,
        `Email: ${email}`,
        `Mandate / Scope: ${scope || 'Real Estate, Construction or Management Consultancy'}`,
        `Estimated Built-Up Area / Site: ${area || 'To be discussed'}`,
        '',
        'Brief:',
        message,
        '',
        '---',
        'Prepared via Srikara Real Estate Developers Portal (UDYAM-GJ-01-0024003)'
      ];
      const mailtoHref = `mailto:SHYAM1811@GMAIL.COM?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join('\n'))}`;

      if (alertBox) {
        alertBox.className = 'form-alert is-success';
        alertBox.innerHTML =
          `<strong>Consultation brief prepared for ${name.replace(/</g, '&lt;')}.</strong> ` +
          `Click below to send your mandate directly to <strong>SHYAM1811@GMAIL.COM</strong>.`;
      }

      if (mailtoFallback) {
        mailtoFallback.href = mailtoHref;
        mailtoFallback.style.display = 'inline-flex';
      }
    });
  }
})();
