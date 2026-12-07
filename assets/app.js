(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- mobile menu ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var mobileNav = document.getElementById('mobile-nav');
  if (toggle && mobileNav) {
    var closeMenu = function () {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', '메뉴 열기');
      mobileNav.hidden = true;
    };
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      if (open) {
        closeMenu();
      } else {
        toggle.setAttribute('aria-expanded', 'true');
        toggle.setAttribute('aria-label', '메뉴 닫기');
        mobileNav.hidden = false;
      }
    });
    mobileNav.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !mobileNav.hidden) closeMenu();
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 940 && !mobileNav.hidden) closeMenu();
    });
  }

  /* ---------- FAQ accordion ---------- */
  var faqButtons = Array.prototype.slice.call(document.querySelectorAll('.faq__q'));
  faqButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq__item');
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      var isOpen = btn.getAttribute('aria-expanded') === 'true';

      faqButtons.forEach(function (other) {
        if (other === btn) return;
        var otherItem = other.closest('.faq__item');
        var otherPanel = document.getElementById(other.getAttribute('aria-controls'));
        other.setAttribute('aria-expanded', 'false');
        otherItem.classList.remove('is-open');
        if (otherPanel) otherPanel.style.maxHeight = '0px';
      });

      if (isOpen) {
        btn.setAttribute('aria-expanded', 'false');
        item.classList.remove('is-open');
        panel.style.maxHeight = '0px';
      } else {
        btn.setAttribute('aria-expanded', 'true');
        item.classList.add('is-open');
        panel.style.maxHeight = panel.scrollHeight + 'px';
      }
    });
  });

  window.addEventListener('resize', function () {
    document.querySelectorAll('.faq__item.is-open .faq__a').forEach(function (panel) {
      panel.style.maxHeight = panel.scrollHeight + 'px';
    });
  });

  /* open the first question so the section never looks empty */
  if (faqButtons.length) {
    var first = faqButtons[0];
    var firstPanel = document.getElementById(first.getAttribute('aria-controls'));
    first.setAttribute('aria-expanded', 'true');
    first.closest('.faq__item').classList.add('is-open');
    if (firstPanel) firstPanel.style.maxHeight = firstPanel.scrollHeight + 'px';
  }

  /* ---------- reveal on scroll ---------- */
  var items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || reduce) {
    items.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- KPI count up ---------- */
  var counters = document.querySelectorAll('.count');
  var runCount = function (el) {
    var target = parseInt(el.getAttribute('data-target'), 10) || 0;
    if (reduce) { el.textContent = String(target); return; }
    var start = null;
    var dur = 1100;
    var step = function (ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) window.requestAnimationFrame(step);
    };
    window.requestAnimationFrame(step);
  };
  if (counters.length) {
    if (!('IntersectionObserver' in window)) {
      counters.forEach(runCount);
    } else {
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            runCount(entry.target);
            cio.unobserve(entry.target);
          }
        });
      }, { threshold: 0.6 });
      counters.forEach(function (el) { cio.observe(el); });
    }
  }
  /* ---------- tel / sms: copy fallback for in-app browsers ---------- */
  var TEL_NUMBER = '010-5765-7410';
  var toastEl = null;
  var toastTimer = null;

  var ensureToast = function () {
    if (toastEl) return toastEl;
    toastEl = document.createElement('div');
    toastEl.className = 'toast';
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');
    toastEl.innerHTML =
      '<span class="toast__ico" aria-hidden="true">\uD83D\uDCDE</span>' +
      '<span class="toast__text"><b>' + TEL_NUMBER + '</b> \uBC88\uD638\uAC00 \uBCF5\uC0AC\uB418\uC5C8\uC5B4\uC694.<br>' +
      '\uBC14\uB85C \uC5F0\uACB0\uB418\uC9C0 \uC54A\uC73C\uBA74 \uC804\uD654\u00B7\uBB38\uC790 \uC571\uC5D0 \uBD99\uC5EC\uB123\uC5B4 \uC8FC\uC138\uC694.</span>';
    document.body.appendChild(toastEl);
    return toastEl;
  };

  var showToast = function () {
    var t = ensureToast();
    window.requestAnimationFrame(function () { t.classList.add('is-visible'); });
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { t.classList.remove('is-visible'); }, 7000);
  };

  var copyNumber = function (text) {
    var done = false;
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.setAttribute('aria-hidden', 'true');
      ta.style.cssText = 'position:fixed;top:0;left:-9999px;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      done = document.execCommand('copy');
      document.body.removeChild(ta);
    } catch (err) {
      done = false;
    }
    if (!done && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(function () {});
    }
  };

  document.addEventListener('click', function (e) {
    var el = e.target;
    var link = el && el.closest ? el.closest('a[href]') : null;
    if (!link) return;
    var href = link.getAttribute('href') || '';
    if (href.indexOf('tel:') !== 0 && href.indexOf('sms:') !== 0) return;
    copyNumber(TEL_NUMBER);
    showToast();
  }, true);
})();
