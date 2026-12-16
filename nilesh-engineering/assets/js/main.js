(function () {
  'use strict';

  /* Sticky Header */
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* Mobile Drawer */
  const navToggle = document.querySelector('[data-nav-toggle]');
  const drawer = document.querySelector('[data-mobile-drawer]');
  const drawerClose = document.querySelector('[data-drawer-close]');

  function setDrawer(open) {
    if (!drawer) return;
    drawer.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (navToggle && drawer) {
    navToggle.addEventListener('click', () => setDrawer(true));
    if (drawerClose) drawerClose.addEventListener('click', () => setDrawer(false));
    drawer.addEventListener('click', (e) => {
      if (e.target === drawer) setDrawer(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) setDrawer(false);
    });
  }

  /* Subtle Scroll Reveal */
  const revealItems = document.querySelectorAll('.reveal');
  if (revealItems.length) {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) {
      revealItems.forEach((el) => el.classList.add('is-visible'));
    } else {
      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      revealItems.forEach((el) => observer.observe(el));
    }
  }

  /* Equipment Filter & Search */
  const equipCards = document.querySelectorAll('[data-equip-card]');
  const filterBtns = document.querySelectorAll('[data-filter-equip]');
  const searchInput = document.querySelector('[data-equip-search]');
  const emptyState = document.querySelector('[data-empty-state]');

  if (equipCards.length) {
    let activeEquip = 'all';

    function applyEquipFilter() {
      const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
      let count = 0;

      equipCards.forEach((card) => {
        const cat = card.getAttribute('data-equip-cat') || '';
        const text = card.textContent.toLowerCase();
        const matchCat = activeEquip === 'all' || cat === activeEquip;
        const matchSearch = !q || text.includes(q);
        const visible = matchCat && matchSearch;
        card.classList.toggle('is-hidden', !visible);
        if (visible) count += 1;
      });

      if (emptyState) {
        emptyState.style.display = count === 0 ? 'block' : 'none';
      }
    }

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeEquip = btn.getAttribute('data-filter-equip') || 'all';
        filterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        applyEquipFilter();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', applyEquipFilter);
    }
  }

  /* Interactive Exhaust Airflow (CFM) & Duct Sizing Estimator */
  const cfmForm = document.querySelector('[data-cfm-estimator]');
  if (cfmForm) {
    const lengthInput = document.getElementById('cfm-length');
    const widthInput = document.getElementById('cfm-width');
    const faceVelInput = document.getElementById('cfm-face-vel');
    const ductVelInput = document.getElementById('cfm-duct-vel');

    const cfmOut = document.getElementById('cfm-output');
    const areaOut = document.getElementById('cfm-area-output');
    const ductOut = document.getElementById('cfm-duct-output');
    const motorOut = document.getElementById('cfm-motor-output');
    const rfqLink = document.getElementById('cfm-rfq-link');

    function updateCfmEstimate() {
      const lengthFt = Math.max(1, parseFloat(lengthInput.value) || 6);
      const widthFt = Math.max(1, parseFloat(widthInput.value) || 3.5);
      const faceVel = Math.max(50, parseFloat(faceVelInput.value) || 100);
      const ductVel = Math.max(800, parseFloat(ductVelInput.value) || 1800);

      const areaSqFt = lengthFt * widthFt;
      const requiredCfm = Math.round(areaSqFt * faceVel);
      const ductAreaSqFt = requiredCfm / ductVel;
      const diameterFt = Math.sqrt((4 * ductAreaSqFt) / Math.PI);
      const diameterInch = diameterFt * 12;
      const diameterMm = Math.round(diameterInch * 25.4 / 25) * 25;

      let motorHp = '1.5 HP';
      if (requiredCfm > 12000) motorHp = '10 – 15 HP';
      else if (requiredCfm > 7500) motorHp = '5 – 7.5 HP';
      else if (requiredCfm > 4000) motorHp = '3 HP';
      else if (requiredCfm > 2200) motorHp = '2 HP';

      if (cfmOut) cfmOut.textContent = requiredCfm.toLocaleString('en-IN') + ' CFM';
      if (areaOut) areaOut.textContent = areaSqFt.toFixed(1) + ' sq. ft.';
      if (ductOut) ductOut.textContent = diameterMm + ' mm (' + diameterInch.toFixed(1) + ' in)';
      if (motorOut) motorOut.textContent = motorHp + ' (est. 2.5"–4" WG)';

      if (rfqLink) {
        const specs =
          'CFM / Duct Sizing Estimate: Hood Footprint ' +
          lengthFt +
          ' ft × ' +
          widthFt +
          ' ft (' +
          areaSqFt.toFixed(1) +
          ' sq.ft), Face Velocity ' +
          faceVel +
          ' FPM, Target Duct Velocity ' +
          ductVel +
          ' FPM -> Required Airflow: ' +
          requiredCfm +
          ' CFM, Recommended Circular Duct: ' +
          diameterMm +
          ' mm, Indicative Blower Motor: ' +
          motorHp +
          '.';
        rfqLink.href =
          'contact.html?equipment=' +
          encodeURIComponent('Exhaust Hoods') +
          '&specs=' +
          encodeURIComponent(specs);
      }
    }

    [lengthInput, widthInput, faceVelInput, ductVelInput].forEach((el) => {
      if (el) el.addEventListener('input', updateCfmEstimate);
    });
    cfmForm.addEventListener('submit', (e) => {
      e.preventDefault();
      updateCfmEstimate();
    });
    updateCfmEstimate();
  }

  /* Contact Page RFQ Pre-fill & Form Validation */
  const rfqForm = document.querySelector('[data-contact-form]');
  if (rfqForm) {
    const params = new URLSearchParams(window.location.search);
    const equipParam = params.get('equipment');
    const specsParam = params.get('specs');

    const equipSelect = rfqForm.querySelector('#rfq-equipment');
    const specsArea = rfqForm.querySelector('#rfq-specs');

    if (equipParam && equipSelect) {
      Array.from(equipSelect.options).forEach((opt) => {
        if (
          opt.value.toLowerCase() === equipParam.toLowerCase() ||
          opt.text.toLowerCase().includes(equipParam.toLowerCase())
        ) {
          equipSelect.value = opt.value;
        }
      });
    }

    if (specsParam && specsArea) {
      specsArea.value = specsParam;
    }

    const feedback = document.querySelector('[data-form-feedback]');
    const mailtoFallback = document.querySelector('[data-mailto-fallback]');

    rfqForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const company = (rfqForm.querySelector('#rfq-company')?.value || '').trim();
      const email = (rfqForm.querySelector('#rfq-email')?.value || '').trim();
      const material = (rfqForm.querySelector('#rfq-material')?.value || '').trim();
      const equipment = equipSelect ? equipSelect.value : 'Industrial Machinery';
      const specs = (specsArea?.value || '').trim();

      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!company || !emailValid || !specs) {
        if (feedback) {
          feedback.className = 'form-feedback is-error';
          feedback.textContent = 'Please provide your company/contact name, a valid email address, and technical specifications.';
        }
        return;
      }

      const subject = 'RFQ — ' + equipment + ' (' + company + ')';
      const body =
        'Company / Contact: ' + company + '\n' +
        'Email: ' + email + '\n' +
        'Equipment Category: ' + equipment + '\n' +
        'Preferred MOC / Operating Medium: ' + (material || 'To be specified') + '\n\n' +
        'Technical Specifications & Duty Parameters:\n' + specs + '\n\n' +
        'Submitted to Nilesh Engineering, Phase-1, G.I.D.C. Vatva, Ahmedabad (UDYAM-GJ-01-0024961).';

      const mailtoHref =
        'mailto:rp401601@gmail.com?subject=' +
        encodeURIComponent(subject) +
        '&body=' +
        encodeURIComponent(body);

      if (feedback) {
        feedback.className = 'form-feedback is-success';
        feedback.innerHTML =
          '<strong>RFQ prepared for ' +
          company.replace(/</g, '&lt;') +
          '.</strong> Our Vatva GIDC fabrication team reviews technical inquiries within 1 business day. ' +
          'Click below to send this RFQ directly via your email client.';
      }

      if (mailtoFallback) {
        mailtoFallback.href = mailtoHref;
        mailtoFallback.style.display = 'inline-flex';
      }
    });
  }
})();
