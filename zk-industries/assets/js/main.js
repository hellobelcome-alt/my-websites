/* ==========================================================================
   ZK INDUSTRIES — Interactive Frontend Logic
   Sticky Header, Mobile Drawer, Scroll Reveal, Product Filter + Search,
   Batch Production & Material RFQ Estimator, Pre-fill & Form Validation
   ========================================================================== */

(function () {
  'use strict';

  const EMAIL_TARGET = 'zkengineering.info@gmail.com';

  /* ---------- Sticky Header ---------- */
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Mobile Navigation Drawer ---------- */
  const navToggle = document.querySelector('[data-nav-toggle]');
  const mobileDrawer = document.querySelector('[data-mobile-drawer]');

  if (navToggle && mobileDrawer) {
    navToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('open')) {
        mobileDrawer.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.focus();
      }
    });
  }

  /* ---------- Scroll Reveal ---------- */
  const revealEls = document.querySelectorAll('[data-reveal]');
  if (revealEls.length > 0) {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-visible'));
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
        { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
      );
      revealEls.forEach((el) => observer.observe(el));
    }
  }

  /* ---------- Product Filter + Search ---------- */
  const filterBtns = document.querySelectorAll('[data-filter-btn]');
  const searchInput = document.querySelector('[data-product-search]');
  const productCards = document.querySelectorAll('[data-product-card]');
  const emptyNotice = document.querySelector('[data-products-empty]');
  const resultCount = document.querySelector('[data-result-count]');

  let activeCategory = 'All';

  function applyProductFilter() {
    if (!productCards.length) return;
    const query = (searchInput ? searchInput.value : '').trim().toLowerCase();
    let visible = 0;

    productCards.forEach((card) => {
      const cat = card.getAttribute('data-category') || '';
      const text = (card.textContent || '').toLowerCase();
      const matchCat = activeCategory === 'All' || cat === activeCategory;
      const matchSearch = !query || text.includes(query);
      const show = matchCat && matchSearch;
      card.style.display = show ? '' : 'none';
      if (show) visible += 1;
    });

    if (emptyNotice) {
      emptyNotice.style.display = visible === 0 ? 'block' : 'none';
    }
    if (resultCount) {
      resultCount.textContent = `${visible} capability line${visible === 1 ? '' : 's'} shown`;
    }
  }

  if (filterBtns.length) {
    const urlParams = new URLSearchParams(window.location.search);
    const initialCat = urlParams.get('cat');
    if (initialCat) {
      filterBtns.forEach((btn) => {
        if (btn.getAttribute('data-filter-btn') === initialCat) {
          activeCategory = initialCat;
        }
      });
    }

    filterBtns.forEach((btn) => {
      const btnCat = btn.getAttribute('data-filter-btn');
      btn.classList.toggle('active', btnCat === activeCategory);

      btn.addEventListener('click', () => {
        activeCategory = btnCat;
        filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
        applyProductFilter();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', applyProductFilter);
    }

    applyProductFilter();
  }

  /* ---------- Interactive Batch Production & Material RFQ Estimator ---------- */
  const estMaterial = document.querySelector('#est-material');
  const estQty = document.querySelector('#est-qty');
  const estFinish = document.querySelector('#est-finish');
  const estLeadOut = document.querySelector('[data-est-lead]');
  const estTierOut = document.querySelector('[data-est-tier]');
  const estBriefOut = document.querySelector('[data-est-brief]');
  const estSendBtn = document.querySelector('[data-est-send]');

  const MATERIAL_DAYS = {
    'Mild Steel (IS 2062 / EN8)': 0,
    'Stainless Steel (SS 304 / 316)': 2,
    'Aluminium (6061-T6)': 1,
    'Free-Cutting Brass (IS 319)': 2,
    'Engineering Polymer (Nylon / POM)': 1
  };

  const FINISH_DAYS = {
    'As-Machined / Deburred': 0,
    'Zinc / Electro-Plated': 2,
    'Industrial Powder Coated': 3,
    'Anodized / Passivated': 3
  };

  const QTY_BASE = {
    '50': { days: 5, tier: 'Prototype / Pilot Lot (100% Dimensional Check)' },
    '250': { days: 8, tier: 'Small Production Batch (FAI + 20% Sample)' },
    '500': { days: 11, tier: 'Standard Batch (FAI + In-Process Gauge)' },
    '1000': { days: 15, tier: 'Volume Run (Batch Lot SPC + Jig Check)' },
    '2500+': { days: 21, tier: 'Scheduled OEM Contract (Phased Dispatch)' }
  };

  function updateRfqEstimate() {
    if (!estMaterial || !estQty || !estFinish) return;

    const mat = estMaterial.value;
    const qty = estQty.value;
    const fin = estFinish.value;

    const base = QTY_BASE[qty] || QTY_BASE['250'];
    const totalMin = base.days + (MATERIAL_DAYS[mat] || 0) + (FINISH_DAYS[fin] || 0);
    const totalMax = totalMin + 3;

    const leadText = `${totalMin} – ${totalMax} Working Days`;
    const brief = `Material: ${mat} | Batch Qty: ${qty} pcs | Finish: ${fin} | Est. Lead Time: ${leadText} (${base.tier})`;

    if (estLeadOut) estLeadOut.textContent = leadText;
    if (estTierOut) estTierOut.textContent = base.tier;
    if (estBriefOut) estBriefOut.textContent = brief;

    if (estSendBtn) {
      estSendBtn.setAttribute('href', `contact.html?rfq=${encodeURIComponent(brief)}`);
    }
  }

  if (estMaterial && estQty && estFinish) {
    [estMaterial, estQty, estFinish].forEach((el) => {
      el.addEventListener('change', updateRfqEstimate);
    });
    updateRfqEstimate();
  }

  /* ---------- Contact Form Pre-fill & Validation ---------- */
  const rfqForm = document.querySelector('[data-rfq-form]');
  if (rfqForm) {
    const params = new URLSearchParams(window.location.search);
    const prefillRfq = params.get('rfq');
    const prefillProduct = params.get('product');
    const prefillCat = params.get('category');

    const msgField = rfqForm.querySelector('#rfq-message');
    const catField = rfqForm.querySelector('#rfq-category');

    if (prefillRfq && msgField) {
      msgField.value = `Batch Production RFQ Estimate:\n${prefillRfq}\n\nDrawing / Tolerance Notes (e.g., ±0.05 mm, CAD/PDF available): `;
    } else if (prefillProduct && msgField) {
      msgField.value = `Requesting manufacturing quotation for:\n${prefillProduct}\n\nRequired Batch Qty & Material Grade: `;
    }

    if (prefillCat && catField) {
      Array.from(catField.options).forEach((opt) => {
        if (opt.value === prefillCat) catField.value = prefillCat;
      });
    }

    const statusBox = document.querySelector('[data-form-status]');

    rfqForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let isValid = true;

      const requiredFields = rfqForm.querySelectorAll('[data-required]');
      requiredFields.forEach((field) => {
        const group = field.closest('.form-group');
        const val = field.value.trim();
        let valid = val.length > 0;

        if (valid && field.type === 'email') {
          valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
        }

        if (!valid) {
          isValid = false;
          if (group) group.classList.add('has-error');
        } else if (group) {
          group.classList.remove('has-error');
        }
      });

      if (!isValid) return;

      const name = rfqForm.querySelector('#rfq-name').value.trim();
      const company = (rfqForm.querySelector('#rfq-company')?.value || '').trim();
      const email = rfqForm.querySelector('#rfq-email').value.trim();
      const category = rfqForm.querySelector('#rfq-category').value;
      const message = rfqForm.querySelector('#rfq-message').value.trim();

      const refId = `ZK-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const mailSubject = encodeURIComponent(`[${refId}] Manufacturing RFQ — ${category} (${company || name})`);
      const mailBody = encodeURIComponent(
        `RFQ Reference: ${refId}\nContact Person: ${name}\nCompany / Plant: ${company || 'Not Specified'}\nReply Email: ${email}\nWork Division: ${category}\n\nTechnical Specification & Batch Details:\n${message}`
      );
      const mailtoHref = `mailto:${EMAIL_TARGET}?subject=${mailSubject}&body=${mailBody}`;

      if (statusBox) {
        statusBox.className = 'form-status success';
        statusBox.innerHTML = `
          <strong>Manufacturing RFQ Prepared (${refId})</strong><br>
          Thank you, ${escapeHtml(name)}. Your technical brief is formatted for ZK INDUSTRIES (Narol, Ahmedabad).
          Send directly from your email client via:
          <a href="${mailtoHref}" style="font-weight:700; text-decoration:underline;">Dispatch RFQ to ${EMAIL_TARGET}</a>.
        `;
        statusBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
})();
