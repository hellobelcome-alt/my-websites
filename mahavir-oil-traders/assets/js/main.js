/* Mahavir Oil Traders — Main Interactive Script */
(function () {
  'use strict';

  // 1. Sticky Header Scroll Shadow
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () {
      if (window.scrollY > 12) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // 2. Mobile Navigation Drawer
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

  // 3. Subtle Scroll Reveal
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

  // 4. Products Catalog Filter & Search (products.html)
  var filterBtns = document.querySelectorAll('.filter-btn[data-category]');
  var searchInput = document.getElementById('catalogSearch');
  var productCards = document.querySelectorAll('.product-card[data-category]');
  var emptyState = document.getElementById('catalogEmpty');
  var countEl = document.getElementById('catalogCount');

  if (productCards.length) {
    var activeCategory = 'all';

    var filterCatalog = function () {
      var query = (searchInput ? searchInput.value : '').trim().toLowerCase();
      var visibleCount = 0;

      productCards.forEach(function (card) {
        var cat = card.getAttribute('data-category');
        var text = (card.textContent || '').toLowerCase();
        var catMatch = activeCategory === 'all' || cat === activeCategory;
        var textMatch = !query || text.indexOf(query) !== -1;

        if (catMatch && textMatch) {
          card.style.display = 'flex';
          visibleCount += 1;
        } else {
          card.style.display = 'none';
        }
      });

      if (countEl) {
        countEl.textContent = 'Showing ' + visibleCount + ' of ' + productCards.length + ' grades';
      }
      if (emptyState) {
        emptyState.style.display = visibleCount === 0 ? 'block' : 'none';
      }
    };

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        filterBtns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        activeCategory = btn.getAttribute('data-category');
        filterCatalog();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', filterCatalog);
    }

    // Apply ?cat= URL parameter if navigated from home category cards
    var urlParams = new URLSearchParams(window.location.search);
    var initCat = urlParams.get('cat');
    if (initCat) {
      filterBtns.forEach(function (btn) {
        if (btn.getAttribute('data-category') === initCat) {
          filterBtns.forEach(function (b) { b.classList.remove('active'); });
          btn.classList.add('active');
          activeCategory = initCat;
        }
      });
    }
    filterCatalog();
  }

  // 5. Drum & Tonnage Packaging Estimator (products.html)
  var packSelect = document.getElementById('packFormat');
  var qtyInput = document.getElementById('packQty');
  var densityInput = document.getElementById('densityFactor');
  var estTotalKg = document.getElementById('estTotalKg');
  var estTotalMt = document.getElementById('estTotalMt');
  var estDispatchNote = document.getElementById('estDispatchNote');

  if (packSelect && qtyInput && estTotalKg) {
    var updateEstimator = function () {
      var unitKg = parseFloat(packSelect.value) || 180;
      var qty = Math.max(1, parseInt(qtyInput.value, 10) || 1);
      var sg = densityInput ? (parseFloat(densityInput.value) || 0.86) : 0.86;
      var isLitrePack = packSelect.options[packSelect.selectedIndex].getAttribute('data-unit') === 'litre';

      var netKg = isLitrePack ? (unitKg * sg * qty) : (unitKg * qty);
      var mt = netKg / 1000;

      estTotalKg.textContent = Math.round(netKg).toLocaleString('en-IN') + ' kg';
      if (estTotalMt) {
        estTotalMt.textContent = mt.toFixed(2) + ' MT';
      }
      if (estDispatchNote) {
        if (mt >= 16) {
          estDispatchNote.textContent = 'Full Truckload / Tanker dispatch eligible from Kathwada GIDC';
        } else if (mt >= 3) {
          estDispatchNote.textContent = 'Palletized LCV / Tempo commercial dispatch across Gujarat & Western India';
        } else {
          estDispatchNote.textContent = 'Standard drum/carton lot dispatch with batch COA & MSDS';
        }
      }
    };

    packSelect.addEventListener('change', updateEstimator);
    qtyInput.addEventListener('input', updateEstimator);
    if (densityInput) densityInput.addEventListener('input', updateEstimator);
    updateEstimator();
  }

  // 6. Contact Form Pre-fill (?product=) & Validation (contact.html)
  var inquiryForm = document.getElementById('msdsInquiryForm');
  var productField = document.getElementById('productInterest');
  if (productField) {
    var params = new URLSearchParams(window.location.search);
    var requestedProduct = params.get('product');
    if (requestedProduct) {
      var matched = false;
      for (var i = 0; i < productField.options.length; i += 1) {
        if (productField.options[i].value.toLowerCase() === requestedProduct.toLowerCase()) {
          productField.selectedIndex = i;
          matched = true;
          break;
        }
      }
      if (!matched) {
        var opt = document.createElement('option');
        opt.value = requestedProduct;
        opt.textContent = requestedProduct;
        productField.appendChild(opt);
        productField.value = requestedProduct;
      }
    }
  }

  if (inquiryForm) {
    var confirmationBox = document.getElementById('inquiryConfirmation');
    var mailtoFallback = document.getElementById('mailtoFallback');
    var refIdSpan = document.getElementById('inquiryRefId');

    inquiryForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var valid = true;

      var requiredIds = ['contactName', 'companyName', 'contactEmail', 'productInterest', 'quantityReq'];
      requiredIds.forEach(function (id) {
        var input = document.getElementById(id);
        if (!input) return;
        var group = input.closest('.form-group');
        var val = (input.value || '').trim();
        var isEmail = id === 'contactEmail';
        var emailOk = !isEmail || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);

        if (!val || !emailOk) {
          valid = false;
          if (group) group.classList.add('has-error');
        } else {
          if (group) group.classList.remove('has-error');
        }
      });

      if (!valid) return;

      var name = document.getElementById('contactName').value.trim();
      var company = document.getElementById('companyName').value.trim();
      var email = document.getElementById('contactEmail').value.trim();
      var product = document.getElementById('productInterest').value.trim();
      var qty = document.getElementById('quantityReq').value.trim();
      var docType = document.getElementById('docRequirement') ? document.getElementById('docRequirement').value : 'MSDS + Rate Quote';
      var notes = document.getElementById('inquiryNotes') ? document.getElementById('inquiryNotes').value.trim() : '';

      var refCode = 'MOT-' + new Date().getFullYear() + '-' + String(Math.floor(1000 + Math.random() * 9000));
      if (refIdSpan) refIdSpan.textContent = refCode;

      var subject = encodeURIComponent('[' + refCode + '] ' + docType + ' Request: ' + product + ' (' + company + ')');
      var bodyText = [
        'Reference ID: ' + refCode,
        'Contact Person: ' + name,
        'Company: ' + company,
        'Reply Email: ' + email,
        'Product / Grade: ' + product,
        'Estimated Quantity: ' + qty,
        'Documentation Needed: ' + docType,
        'Additional Notes: ' + (notes || 'N/A')
      ].join('\n');

      if (mailtoFallback) {
        mailtoFallback.href = 'mailto:mahaviroiltraders@gmail.com?subject=' + subject + '&body=' + encodeURIComponent(bodyText);
      }

      if (confirmationBox) {
        confirmationBox.classList.add('is-visible');
        confirmationBox.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'nearest' });
      }
    });
  }
})();
