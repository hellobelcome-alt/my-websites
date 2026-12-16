(function () {
  'use strict';

  /* Sticky Header Shadow */
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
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
    if (drawerClose) {
      drawerClose.addEventListener('click', () => setDrawer(false));
    }
    drawer.addEventListener('click', (e) => {
      if (e.target === drawer) setDrawer(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        setDrawer(false);
      }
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

  /* Insurance Services Filter & Search */
  const serviceCards = document.querySelectorAll('[data-service-card]');
  const filterButtons = document.querySelectorAll('[data-filter-cat]');
  const searchInput = document.querySelector('[data-service-search]');
  const emptyState = document.querySelector('[data-empty-state]');

  if (serviceCards.length) {
    let activeCategory = 'all';

    function applyServiceFilters() {
      const query = (searchInput ? searchInput.value : '').trim().toLowerCase();
      let visibleCount = 0;

      serviceCards.forEach((card) => {
        const cat = card.getAttribute('data-category') || '';
        const text = card.textContent.toLowerCase();
        const matchesCat = activeCategory === 'all' || cat === activeCategory;
        const matchesSearch = !query || text.includes(query);
        const show = matchesCat && matchesSearch;
        card.classList.toggle('is-hidden', !show);
        if (show) visibleCount += 1;
      });

      if (emptyState) {
        emptyState.style.display = visibleCount === 0 ? 'block' : 'none';
      }
    }

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategory = btn.getAttribute('data-filter-cat') || 'all';
        filterButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
        applyServiceFilters();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', applyServiceFilters);
    }
  }

  /* Coverage Need Estimator */
  const estimatorForm = document.querySelector('[data-coverage-estimator]');
  if (estimatorForm) {
    const incomeInput = document.getElementById('est-income');
    const dependentsInput = document.getElementById('est-dependents');
    const existingInput = document.getElementById('est-existing');
    const loansInput = document.getElementById('est-loans');

    const gapOut = document.getElementById('est-gap-output');
    const recommendedOut = document.getElementById('est-recommended-output');
    const healthOut = document.getElementById('est-health-output');
    const statusOut = document.getElementById('est-status-output');
    const bookLink = document.getElementById('est-book-link');

    function formatINR(lakhs) {
      if (lakhs >= 100) {
        return '₹ ' + (lakhs / 100).toFixed(2) + ' Cr';
      }
      return '₹ ' + lakhs.toFixed(1) + ' Lakhs';
    }

    function calculateCoverage() {
      const income = Math.max(2, parseFloat(incomeInput.value) || 12);
      const dependents = Math.max(0, Math.min(8, parseInt(dependentsInput.value, 10) || 0));
      const existing = Math.max(0, parseFloat(existingInput.value) || 0);
      const loans = Math.max(0, parseFloat(loansInput.value) || 0);

      const multiplier = dependents >= 3 ? 15 : dependents >= 1 ? 12 : 8;
      const recommendedLife = income * multiplier + loans;
      const gap = Math.max(0, recommendedLife - existing);
      const recommendedHealth = dependents >= 3 ? 20 : dependents >= 1 ? 15 : 10;

      if (recommendedOut) recommendedOut.textContent = formatINR(recommendedLife);
      if (gapOut) gapOut.textContent = gap > 0 ? formatINR(gap) : 'Adequately Covered';
      if (healthOut) healthOut.textContent = '₹ ' + recommendedHealth + ' Lakhs Floater';
      if (statusOut) {
        statusOut.textContent =
          gap > 0
            ? 'Protection gap detected — consider term + health top-up review'
            : 'Base life cover meets standard benchmark; review riders & health inflation';
      }

      if (bookLink) {
        const summary =
          'Coverage Estimator Summary: Annual Income ₹' +
          income +
          'L, Dependents: ' +
          dependents +
          ', Existing Cover: ₹' +
          existing +
          'L, Liabilities: ₹' +
          loans +
          'L. Recommended Life Cover: ' +
          formatINR(recommendedLife) +
          ' | Gap: ' +
          (gap > 0 ? formatINR(gap) : 'Nil') +
          ' | Suggested Health Cover: ₹' +
          recommendedHealth +
          'L.';
        bookLink.href =
          'contact.html?service=' +
          encodeURIComponent('Life & Term Insurance') +
          '&notes=' +
          encodeURIComponent(summary);
      }
    }

    [incomeInput, dependentsInput, existingInput, loansInput].forEach((el) => {
      if (el) el.addEventListener('input', calculateCoverage);
    });
    estimatorForm.addEventListener('submit', (e) => {
      e.preventDefault();
      calculateCoverage();
    });
    calculateCoverage();
  }

  /* Claims Readiness Tabs */
  const claimTabs = document.querySelectorAll('[data-claim-tab]');
  const claimPanels = document.querySelectorAll('[data-claim-panel]');
  if (claimTabs.length && claimPanels.length) {
    claimTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.getAttribute('data-claim-tab');
        claimTabs.forEach((t) => t.classList.toggle('is-active', t === tab));
        claimPanels.forEach((p) => {
          p.classList.toggle('is-active', p.getAttribute('data-claim-panel') === target);
        });
      });
    });
  }

  /* Contact Page Pre-fill & Form Validation */
  const contactForm = document.querySelector('[data-contact-form]');
  if (contactForm) {
    const params = new URLSearchParams(window.location.search);
    const serviceParam = params.get('service');
    const notesParam = params.get('notes');

    const serviceSelect = contactForm.querySelector('#contact-service');
    const messageBox = contactForm.querySelector('#contact-message');

    if (serviceParam && serviceSelect) {
      Array.from(serviceSelect.options).forEach((opt) => {
        if (opt.value.toLowerCase() === serviceParam.toLowerCase() || opt.text.toLowerCase().includes(serviceParam.toLowerCase())) {
          serviceSelect.value = opt.value;
        }
      });
    }
    if (notesParam && messageBox) {
      messageBox.value = notesParam;
    }

    const feedback = document.querySelector('[data-form-feedback]');
    const mailtoFallback = document.querySelector('[data-mailto-fallback]');

    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (contactForm.querySelector('#contact-name')?.value || '').trim();
      const email = (contactForm.querySelector('#contact-email')?.value || '').trim();
      const phone = (contactForm.querySelector('#contact-phone')?.value || '').trim();
      const service = serviceSelect ? serviceSelect.value : 'General Insurance Advisory';
      const message = (messageBox?.value || '').trim();

      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!name || !emailValid || !message) {
        if (feedback) {
          feedback.className = 'form-feedback is-error';
          feedback.textContent = 'Please provide your full name, a valid email address, and your advisory requirement.';
        }
        return;
      }

      const subject = 'Insurance Advisory Request — ' + service + ' (' + name + ')';
      const body =
        'Name: ' + name + '\n' +
        'Email: ' + email + '\n' +
        'Phone: ' + (phone || 'Not provided') + '\n' +
        'Advisory Line: ' + service + '\n\n' +
        'Requirement Details:\n' + message + '\n\n' +
        'Submitted via Dharmesh Rasikbhai Patel Advisory Desk (Sola, Ahmedabad).';

      const mailtoHref =
        'mailto:dharmesh@ihub.co.in?subject=' +
        encodeURIComponent(subject) +
        '&body=' +
        encodeURIComponent(body);

      if (feedback) {
        feedback.className = 'form-feedback is-success';
        feedback.innerHTML =
          '<strong>Consultation request prepared for ' +
          name.replace(/</g, '&lt;') +
          '.</strong> Our Sola Science City Road advisory desk responds within 1 business day. ' +
          'You can also send this directly via your email client using the button below.';
      }

      if (mailtoFallback) {
        mailtoFallback.href = mailtoHref;
        mailtoFallback.style.display = 'inline-flex';
      }
    });
  }
})();
