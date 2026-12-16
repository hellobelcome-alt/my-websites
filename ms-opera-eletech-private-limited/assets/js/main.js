/* ==========================================================================
   M/S OPERA ELETECH PRIVATE LIMITED — Interactive Scripts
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

  // 4. Equipment Catalog Filter & Search (products.html)
  const filterButtons = document.querySelectorAll('[data-filter-btn]');
  const searchInput = document.querySelector('[data-catalog-search]');
  const productCards = document.querySelectorAll('[data-product-card]');
  const countLabel = document.querySelector('[data-catalog-count]');
  const emptyState = document.querySelector('[data-catalog-empty]');
  const resetBtn = document.querySelector('[data-catalog-reset]');

  if (productCards.length) {
    let activeCategory = 'all';

    // Check URL ?category=... parameter on load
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

    const applyCatalogFilter = () => {
      const query = (searchInput ? searchInput.value : '').trim().toLowerCase();
      let visibleCount = 0;

      productCards.forEach((card) => {
        const cat = card.dataset.category || '';
        const text = (card.textContent || '').toLowerCase();
        const catMatch = activeCategory === 'all' || cat === activeCategory;
        const queryMatch = !query || text.includes(query);
        const show = catMatch && queryMatch;

        card.style.display = show ? '' : 'none';
        if (show) visibleCount += 1;
      });

      if (countLabel) {
        countLabel.textContent = `Showing ${visibleCount} of ${productCards.length} engineered models`;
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
        applyCatalogFilter();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', applyCatalogFilter);
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        activeCategory = 'all';
        if (searchInput) searchInput.value = '';
        filterButtons.forEach((b) => b.classList.toggle('is-active', b.dataset.filterBtn === 'all'));
        applyCatalogFilter();
      });
    }

    applyCatalogFilter();
  }

  // 5. Interactive Lift Capacity & Travel Height Estimator
  const estimatorForm = document.querySelector('[data-lift-estimator]');
  if (estimatorForm) {
    const loadInput = estimatorForm.querySelector('#est-load');
    const heightInput = estimatorForm.querySelector('#est-height');
    const driveSelect = estimatorForm.querySelector('#est-drive');
    const outMotor = document.querySelector('[data-est-motor]');
    const outPlatform = document.querySelector('[data-est-platform]');
    const outSystem = document.querySelector('[data-est-system]');
    const outDuty = document.querySelector('[data-est-duty]');
    const outNote = document.querySelector('[data-est-note]');
    const estRfqLink = document.querySelector('[data-est-rfq]');

    const updateEstimate = () => {
      const loadKg = Math.max(250, Math.min(10000, Number(loadInput.value) || 1500));
      const heightM = Math.max(1.5, Math.min(24, Number(heightInput.value) || 6));
      const drive = driveSelect.value;

      // Engineering sizing heuristic (standard industrial 0.12 - 0.35 m/s duty)
      const speedMs = drive === 'traction' ? 0.35 : drive === 'hydraulic-cylinder' ? 0.14 : 0.10;
      const eff = drive === 'traction' ? 0.82 : 0.72;
      const rawKw = (loadKg * 9.81 * speedMs) / (1000 * eff);
      // Round up to standard industrial 3-phase IE2/IE3 motor ratings
      const motorRatings = [1.5, 2.2, 3.7, 5.5, 7.5, 9.3, 11, 15, 18.5, 22];
      const recKw = motorRatings.find((r) => r >= rawKw) || 22;

      let platform = '1500 × 1500 mm';
      if (loadKg >= 5000) platform = '2800 × 2400 mm (Heavy Pallet / Forklift Deck)';
      else if (loadKg >= 3000) platform = '2400 × 2000 mm (Dual Euro-Pallet)';
      else if (loadKg >= 1500) platform = '1800 × 1600 mm (Industrial Cage / Trolley)';
      else if (loadKg >= 750) platform = '1400 × 1200 mm (Compact Warehouse Deck)';

      let systemLabel = 'Twin-Cylinder Hydraulic Goods Elevator';
      let note = 'Recommended with collapsible/perforated interlocking landing gates and overload relief valve.';

      if (drive === 'scissor') {
        systemLabel = heightM > 6 ? 'Double-Pantograph Hydraulic Scissor Lift' : 'Single-Stage Heavy Scissor Lift Table';
        note = 'Suited for dock leveling, mezzanine transfer, and pit-mounted assembly lines up to 8m.';
      } else if (drive === 'traction') {
        systemLabel = 'Geared Traction Freight Elevator (VFD Controlled)';
        note = 'Ideal for multi-floor vertical travel above 9m with smoother leveling accuracy (±5 mm).';
      } else if (heightM > 12) {
        systemLabel = 'Guided Multi-Stage Hydraulic Freight Lift';
        note = 'Uses twin synchronized hydraulic rams with dual leaf-chain / wire-rope backup.';
      }

      const stopsApprox = Math.max(2, Math.round(heightM / 3.2) + 1);

      if (outMotor) outMotor.textContent = `${recKw} kW (415V, 3-Ph)`;
      if (outPlatform) outPlatform.textContent = platform;
      if (outSystem) outSystem.textContent = systemLabel;
      if (outDuty) outDuty.textContent = `Approx. ${stopsApprox} Stops / ${heightM.toFixed(1)} m`;
      if (outNote) outNote.textContent = note;

      if (estRfqLink) {
        const summary = `${systemLabel} — ${loadKg} kg, ${heightM} m travel, ${recKw} kW (${platform})`;
        estRfqLink.href = `contact.html?product=${encodeURIComponent(summary)}`;
      }
    };

    [loadInput, heightInput, driveSelect].forEach((el) => {
      if (el) el.addEventListener('input', updateEstimate);
      if (el) el.addEventListener('change', updateEstimate);
    });
    updateEstimate();
  }

  // 6. Contact / RFQ Form Pre-fill & Validation (contact.html)
  const rfqForm = document.querySelector('[data-rfq-form]');
  if (rfqForm) {
    const productField = rfqForm.querySelector('#rfq-product');
    const urlParams = new URLSearchParams(window.location.search);
    const prefillProduct = urlParams.get('product');
    if (prefillProduct && productField) {
      productField.value = prefillProduct;
    }

    const alertBox = document.querySelector('[data-form-alert]');
    const mailtoFallback = document.querySelector('[data-mailto-fallback]');

    rfqForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = rfqForm.querySelector('#rfq-name').value.trim();
      const company = rfqForm.querySelector('#rfq-company').value.trim();
      const email = rfqForm.querySelector('#rfq-email').value.trim();
      const product = productField ? productField.value.trim() : '';
      const load = rfqForm.querySelector('#rfq-load').value.trim();
      const message = rfqForm.querySelector('#rfq-message').value.trim();

      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!name || !emailValid || !message) {
        if (alertBox) {
          alertBox.className = 'form-alert is-error';
          alertBox.textContent = 'Please enter your full name, a valid business email address, and your equipment requirements.';
        }
        return;
      }

      const subject = `RFQ Inquiry: ${product || 'Industrial Lifting Equipment'} — ${company || name}`;
      const bodyLines = [
        `Name: ${name}`,
        `Company: ${company || 'Not specified'}`,
        `Email: ${email}`,
        `Equipment / Configuration: ${product || 'General Lifting / Handling Inquiry'}`,
        `Target Capacity & Travel: ${load || 'To be discussed'}`,
        '',
        'Project Details:',
        message,
        '',
        '---',
        'Prepared via M/S Opera Eletech Private Limited Technical Portal (UDYAM-GJ-01-0024002)'
      ];
      const mailtoHref = `mailto:minesh.opera@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join('\n'))}`;

      if (alertBox) {
        alertBox.className = 'form-alert is-success';
        alertBox.innerHTML =
          `<strong>Inquiry validated for ${name.replace(/</g, '&lt;')}.</strong> ` +
          `Your technical RFQ summary is ready. Click below to dispatch directly via your email client to <strong>minesh.opera@gmail.com</strong>.`;
      }

      if (mailtoFallback) {
        mailtoFallback.href = mailtoHref;
        mailtoFallback.style.display = 'inline-flex';
      }
    });
  }
})();
