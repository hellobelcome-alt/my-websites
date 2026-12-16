/* ==========================================================================
   M/S CELLAD EATERY — Interactive Scripts
   Panjarapole Crossroads, Ahmedabad (Est. 1996)
   ========================================================================== */

(function () {
  'use strict';

  /* 1. Sticky Header & Mobile Drawer */
  const header = document.querySelector('.site-header');
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');

  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 12);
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

  /* 2. Scroll Reveal */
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

  /* 3. Menu Category, Dietary Filter & Live Search (menu.html) */
  const menuGrid = document.getElementById('cellad-menu-grid');
  if (menuGrid) {
    const catButtons = document.querySelectorAll('.filter-btn[data-category]');
    const dietButtons = document.querySelectorAll('.diet-btn[data-diet]');
    const searchInput = document.getElementById('cellad-search');
    const cards = Array.from(menuGrid.querySelectorAll('.menu-card'));
    const emptyBox = document.getElementById('cellad-empty');
    const countLabel = document.getElementById('cellad-count');

    let activeCat = 'all';
    let activeDiet = 'all';

    const applyFilter = () => {
      const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
      let visible = 0;

      cards.forEach((card) => {
        const cat = card.getAttribute('data-category') || '';
        const diet = (card.getAttribute('data-diet') || '').toLowerCase();
        const text = card.textContent.toLowerCase();

        const okCat = activeCat === 'all' || cat === activeCat;
        const okDiet = activeDiet === 'all' || diet.includes(activeDiet.toLowerCase());
        const okQuery = !q || text.includes(q);

        const show = okCat && okDiet && okQuery;
        card.classList.toggle('is-hidden', !show);
        if (show) visible++;
      });

      if (emptyBox) emptyBox.classList.toggle('is-visible', visible === 0);
      if (countLabel) countLabel.textContent = `${visible} fresh item${visible === 1 ? '' : 's'} shown`;
    };

    catButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        catButtons.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        activeCat = btn.getAttribute('data-category') || 'all';
        applyFilter();
      });
    });

    dietButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        dietButtons.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        activeDiet = btn.getAttribute('data-diet') || 'all';
        applyFilter();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', applyFilter);
    }

    menuGrid.querySelectorAll('[data-order-item]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dish = btn.getAttribute('data-order-item');
        try {
          sessionStorage.setItem(
            'cellad_prefill',
            JSON.stringify({
              inquiryType: 'Group Box / Takeaway Order',
              guests: '10',
              message: `Interested in ordering / inquiring about: ${dish} from M/S CELLAD EATERY (Panjarapole Crossroads).`
            })
          );
        } catch (e) {
          /* ignore */
        }
        window.location.href = `contact.html?item=${encodeURIComponent(dish)}`;
      });
    });

    applyFilter();
  }

  /* 4. Custom Bowl / Group Box Inquiry Builder (dining.html) */
  const builderForm = document.getElementById('bowl-builder-form');
  if (builderForm) {
    const modeSelect = document.getElementById('bb-mode');
    const qtyInput = document.getElementById('bb-qty');
    const baseSelect = document.getElementById('bb-base');
    const proteinSelect = document.getElementById('bb-protein');
    const dressingSelect = document.getElementById('bb-dressing');
    const juiceSelect = document.getElementById('bb-juice');
    const toppings = builderForm.querySelectorAll('input[name="toppings"]');

    const outFormat = document.getElementById('bb-out-format');
    const outBowl = document.getElementById('bb-out-bowl');
    const outToppings = document.getElementById('bb-out-toppings');
    const outPairing = document.getElementById('bb-out-pairing');
    const outEstimate = document.getElementById('bb-out-estimate');
    const sendBtn = document.getElementById('bb-send-btn');

    let builderSummaryText = '';

    const updateBuilder = () => {
      const qty = Math.max(1, Math.min(200, parseInt(qtyInput.value, 10) || 1));
      const mode = modeSelect.value;
      const base = baseSelect.value;
      const proteinOpt = proteinSelect.options[proteinSelect.selectedIndex];
      const proteinPrice = parseInt(proteinOpt.getAttribute('data-price') || '210', 10);
      const dressing = dressingSelect.value;
      const juiceOpt = juiceSelect.options[juiceSelect.selectedIndex];
      const juicePrice = parseInt(juiceOpt.getAttribute('data-price') || '0', 10);

      const selectedToppings = [];
      toppings.forEach((cb) => {
        if (cb.checked) selectedToppings.push(cb.value);
      });

      const toppingCost = selectedToppings.length * 15;
      const perBowlPrice = proteinPrice + toppingCost + juicePrice;
      const totalEstimate = perBowlPrice * qty;

      outFormat.textContent = `${mode} × ${qty}`;
      outBowl.textContent = `${base} + ${proteinOpt.value} (${dressing})`;
      outToppings.textContent = selectedToppings.length ? selectedToppings.join(', ') : 'Chef Standard Garnish';
      outPairing.textContent = juiceOpt.value;
      outEstimate.textContent = `₹${totalEstimate.toLocaleString('en-IN')}`;

      builderSummaryText =
        `Custom Bowl / Group Box Inquiry\n` +
        `- Format & Quantity: ${mode} (${qty} box/bowls)\n` +
        `- Base & Protein: ${base} with ${proteinOpt.value}\n` +
        `- Dressing: ${dressing}\n` +
        `- Toppings: ${selectedToppings.length ? selectedToppings.join(', ') : 'Chef Standard Garnish'}\n` +
        `- Cold-Pressed Pairing: ${juiceOpt.value}\n` +
        `- Indicative Total: ₹${totalEstimate.toLocaleString('en-IN')} (₹${perBowlPrice}/unit)`;
    };

    [modeSelect, baseSelect, proteinSelect, dressingSelect, juiceSelect].forEach((el) =>
      el.addEventListener('change', updateBuilder)
    );
    qtyInput.addEventListener('input', updateBuilder);
    toppings.forEach((cb) => cb.addEventListener('change', updateBuilder));

    if (sendBtn) {
      sendBtn.addEventListener('click', () => {
        updateBuilder();
        try {
          sessionStorage.setItem(
            'cellad_prefill',
            JSON.stringify({
              inquiryType: 'Custom Bowl / Group Box Inquiry',
              guests: qtyInput.value,
              message: builderSummaryText
            })
          );
        } catch (e) {
          /* ignore */
        }
        window.location.href = 'contact.html?source=bowl-builder';
      });
    }

    updateBuilder();
  }

  /* 5. Contact Form Pre-fill & Validation (contact.html) */
  const contactForm = document.getElementById('cellad-contact-form');
  if (contactForm) {
    const nameEl = document.getElementById('c-name');
    const emailEl = document.getElementById('c-email');
    const phoneEl = document.getElementById('c-phone');
    const typeEl = document.getElementById('c-type');
    const guestsEl = document.getElementById('c-guests');
    const messageEl = document.getElementById('c-message');
    const statusBox = document.getElementById('c-status');
    const statusText = document.getElementById('c-status-text');
    const mailtoLink = document.getElementById('c-mailto-link');

    const params = new URLSearchParams(window.location.search);
    const itemParam = params.get('item');
    if (itemParam && messageEl && !messageEl.value) {
      messageEl.value = `Interested in ordering / inquiring about: ${itemParam} from M/S CELLAD EATERY.`;
    }

    try {
      const saved = sessionStorage.getItem('cellad_prefill');
      if (saved) {
        const data = JSON.parse(saved);
        if (data.inquiryType && typeEl) {
          Array.from(typeEl.options).forEach((opt) => {
            if (opt.value === data.inquiryType) typeEl.value = data.inquiryType;
          });
        }
        if (data.guests && guestsEl) guestsEl.value = data.guests;
        if (data.message && messageEl) messageEl.value = data.message;
        sessionStorage.removeItem('cellad_prefill');
      }
    } catch (e) {
      /* ignore */
    }

    const setErr = (el, flag) => {
      const g = el.closest('.form-group');
      if (g) g.classList.toggle('has-error', flag);
    };

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;

      if (!nameEl.value.trim() || nameEl.value.trim().length < 2) {
        setErr(nameEl, true);
        ok = false;
      } else {
        setErr(nameEl, false);
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEl.value.trim())) {
        setErr(emailEl, true);
        ok = false;
      } else {
        setErr(emailEl, false);
      }

      if (!messageEl.value.trim() || messageEl.value.trim().length < 10) {
        setErr(messageEl, true);
        ok = false;
      } else {
        setErr(messageEl, false);
      }

      if (!ok) return;

      const subject = encodeURIComponent(`[${typeEl.value}] M/S CELLAD EATERY Inquiry — ${nameEl.value.trim()}`);
      const body = [
        `Name: ${nameEl.value.trim()}`,
        `Email: ${emailEl.value.trim()}`,
        `Caller Phone: ${phoneEl.value.trim() || 'Not provided'}`,
        `Inquiry Type: ${typeEl.value}`,
        `Guests / Boxes: ${guestsEl.value.trim() || 'Not specified'}`,
        '',
        'Details:',
        messageEl.value.trim()
      ].join('\n');

      if (mailtoLink) {
        mailtoLink.setAttribute('href', `mailto:shvyas@hotmail.com?subject=${subject}&body=${encodeURIComponent(body)}`);
      }
      if (statusText) {
        statusText.textContent = `Thank you, ${nameEl.value.trim()}. Your ${typeEl.value.toLowerCase()} note is ready for M/S CELLAD EATERY (401, City Square Building, Panjarapole Crossroads). Use the email button below to send directly to shvyas@hotmail.com.`;
      }
      if (statusBox) {
        statusBox.classList.add('is-visible');
        statusBox.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'nearest' });
      }
    });
  }
})();
