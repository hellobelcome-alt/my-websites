/* ==========================================================================
   Shree Enterprise — Interactive Frontend Logic
   Sticky Header, Mobile Drawer, Scroll Reveal, Catalog Filter + Search,
   Office & Home Order Checklist Builder, Pre-fill & Validated Inquiry Form
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'shree_enterprise_checklist_v1';
  const EMAIL_TARGET = 'DEVS.2410@gmail.com';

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

  /* ---------- Scroll Reveal (with prefers-reduced-motion support) ---------- */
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

  /* ---------- Catalog Filter + Search ---------- */
  const filterBtns = document.querySelectorAll('[data-filter-btn]');
  const searchInput = document.querySelector('[data-catalog-search]');
  const productCards = document.querySelectorAll('[data-product-card]');
  const catalogEmpty = document.querySelector('[data-catalog-empty]');
  const resultCount = document.querySelector('[data-result-count]');

  let activeCategory = 'All';

  function applyCatalogFilter() {
    if (!productCards.length) return;
    const query = (searchInput ? searchInput.value : '').trim().toLowerCase();
    let visibleCount = 0;

    productCards.forEach((card) => {
      const cat = card.getAttribute('data-category') || '';
      const text = (card.textContent || '').toLowerCase();
      const matchesCat = activeCategory === 'All' || cat === activeCategory;
      const matchesQuery = !query || text.includes(query);
      const show = matchesCat && matchesQuery;

      card.style.display = show ? '' : 'none';
      if (show) visibleCount += 1;
    });

    if (catalogEmpty) {
      catalogEmpty.style.display = visibleCount === 0 ? 'block' : 'none';
    }
    if (resultCount) {
      resultCount.textContent = `${visibleCount} item${visibleCount === 1 ? '' : 's'} shown`;
    }
  }

  if (filterBtns.length) {
    // Support pre-selected category from URL ?cat=...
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
        applyCatalogFilter();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', applyCatalogFilter);
    }

    applyCatalogFilter();
  }

  /* ---------- Interactive Office & Home Order Checklist / Quote Builder ---------- */
  const checklistContainer = document.querySelector('[data-checklist-items]');
  const checklistEmpty = document.querySelector('[data-checklist-empty]');
  const checklistCount = document.querySelector('[data-checklist-count]');
  const checklistSubmitBtn = document.querySelector('[data-checklist-quote]');
  const checklistClearBtn = document.querySelector('[data-checklist-clear]');

  function loadChecklist() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (_err) {
      return [];
    }
  }

  function saveChecklist(items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (_err) {
      // Ignore storage quota errors
    }
  }

  let checklist = loadChecklist();

  function renderChecklist() {
    if (!checklistContainer) return;
    checklistContainer.innerHTML = '';

    const totalQty = checklist.reduce((acc, item) => acc + item.qty, 0);
    if (checklistCount) {
      checklistCount.textContent = `${totalQty} unit${totalQty === 1 ? '' : 's'}`;
    }

    if (checklist.length === 0) {
      if (checklistEmpty) checklistEmpty.style.display = 'block';
      if (checklistSubmitBtn) checklistSubmitBtn.setAttribute('aria-disabled', 'true');
      return;
    }

    if (checklistEmpty) checklistEmpty.style.display = 'none';
    if (checklistSubmitBtn) checklistSubmitBtn.removeAttribute('aria-disabled');

    checklist.forEach((item, idx) => {
      const row = document.createElement('div');
      row.className = 'checklist-item';
      row.innerHTML = `
        <div>
          <div class="checklist-item-name">${escapeHtml(item.name)}</div>
          <div class="checklist-item-cat">${escapeHtml(item.category)} · ${escapeHtml(item.unit)}</div>
        </div>
        <div class="qty-controls">
          <button type="button" class="qty-btn" data-qty-dec="${idx}" aria-label="Decrease quantity of ${escapeHtml(item.name)}">−</button>
          <span class="qty-val">${item.qty}</span>
          <button type="button" class="qty-btn" data-qty-inc="${idx}" aria-label="Increase quantity of ${escapeHtml(item.name)}">+</button>
        </div>
      `;
      checklistContainer.appendChild(row);
    });

    checklistContainer.querySelectorAll('[data-qty-dec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-qty-dec'));
        if (checklist[idx].qty > 1) {
          checklist[idx].qty -= 1;
        } else {
          checklist.splice(idx, 1);
        }
        saveChecklist(checklist);
        renderChecklist();
      });
    });

    checklistContainer.querySelectorAll('[data-qty-inc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-qty-inc'));
        checklist[idx].qty += 1;
        saveChecklist(checklist);
        renderChecklist();
      });
    });
  }

  document.querySelectorAll('[data-add-item]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const name = btn.getAttribute('data-item-name');
      const category = btn.getAttribute('data-item-cat');
      const unit = btn.getAttribute('data-item-unit') || 'Pack / Unit';

      const existing = checklist.find((x) => x.name === name);
      if (existing) {
        existing.qty += 1;
      } else {
        checklist.push({ name, category, unit, qty: 1 });
      }
      saveChecklist(checklist);
      renderChecklist();

      const originalText = btn.textContent;
      btn.textContent = 'Added ✓';
      btn.disabled = true;
      setTimeout(() => {
        btn.textContent = originalText;
        btn.disabled = false;
      }, 900);
    });
  });

  if (checklistClearBtn) {
    checklistClearBtn.addEventListener('click', () => {
      checklist = [];
      saveChecklist(checklist);
      renderChecklist();
    });
  }

  if (checklistSubmitBtn) {
    checklistSubmitBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (checklist.length === 0) {
        window.location.href = 'contact.html';
        return;
      }
      const summary = checklist
        .map((item, i) => `${i + 1}. ${item.name} [${item.category}] — Qty: ${item.qty} (${item.unit})`)
        .join('\n');
      const url = `contact.html?product=${encodeURIComponent(summary)}`;
      window.location.href = url;
    });
  }

  renderChecklist();

  /* ---------- Contact Form Pre-fill & Validation ---------- */
  const inquiryForm = document.querySelector('[data-inquiry-form]');
  if (inquiryForm) {
    const params = new URLSearchParams(window.location.search);
    const prefillProduct = params.get('product');
    const prefillCategory = params.get('category');

    const msgField = inquiryForm.querySelector('#inquiry-message');
    const catField = inquiryForm.querySelector('#inquiry-category');

    if (prefillProduct && msgField) {
      msgField.value = `Requesting a quotation for the following items:\n${prefillProduct}\n\nDelivery Location (Ahmedabad / Gujarat): `;
    }
    if (prefillCategory && catField) {
      Array.from(catField.options).forEach((opt) => {
        if (opt.value === prefillCategory) catField.value = prefillCategory;
      });
    }

    const statusBox = document.querySelector('[data-form-status]');

    inquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let isValid = true;

      const requiredFields = inquiryForm.querySelectorAll('[data-required]');
      requiredFields.forEach((field) => {
        const group = field.closest('.form-group');
        const val = field.value.trim();
        let fieldValid = val.length > 0;

        if (fieldValid && field.type === 'email') {
          fieldValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
        }

        if (!fieldValid) {
          isValid = false;
          if (group) group.classList.add('has-error');
        } else if (group) {
          group.classList.remove('has-error');
        }
      });

      if (!isValid) return;

      const name = inquiryForm.querySelector('#inquiry-name').value.trim();
      const company = (inquiryForm.querySelector('#inquiry-company')?.value || '').trim();
      const email = inquiryForm.querySelector('#inquiry-email').value.trim();
      const category = inquiryForm.querySelector('#inquiry-category').value;
      const message = inquiryForm.querySelector('#inquiry-message').value.trim();

      const refId = `SE-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const mailSubject = encodeURIComponent(`[${refId}] Supply Inquiry — ${category} (${name})`);
      const mailBody = encodeURIComponent(
        `Reference ID: ${refId}\nName: ${name}\nOrganization: ${company || 'Individual / Proprietary'}\nReply Email: ${email}\nSupply Category: ${category}\n\nRequirements:\n${message}`
      );
      const mailtoHref = `mailto:${EMAIL_TARGET}?subject=${mailSubject}&body=${mailBody}`;

      if (statusBox) {
        statusBox.className = 'form-status success';
        statusBox.innerHTML = `
          <strong>Quote Request Prepared (${refId})</strong><br>
          Thank you, ${escapeHtml(name)}. Your inquiry details have been validated for Shree Enterprise (New Nikol, Ahmedabad).
          To dispatch immediately from your email client, click:
          <a href="${mailtoHref}" style="font-weight:700; text-decoration:underline;">Send via Email to ${EMAIL_TARGET}</a>.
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
