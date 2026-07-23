/* =========================================================
   법률사무소 담연 — interactions (vanilla JS, no build step)
   ========================================================= */
(function () {
  "use strict";

  /* ---------- Current year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Header shadow on scroll ---------- */
  var header = document.getElementById("site-header");
  function onScroll() {
    if (!header) return;
    if (window.scrollY > 12) header.classList.add("is-scrolled");
    else header.classList.remove("is-scrolled");
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var menuBtn = document.getElementById("menu-btn");
  var mobileMenu = document.getElementById("mobile-menu");
  var menuOpen = false;
  function setMenu(open) {
    menuOpen = open;
    if (!mobileMenu || !menuBtn) return;
    mobileMenu.dataset.open = open ? "true" : "false";
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.style.overflow = open ? "hidden" : "";
  }
  if (menuBtn) menuBtn.addEventListener("click", function () { setMenu(!menuOpen); });
  if (mobileMenu) {
    mobileMenu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { setMenu(false); });
    });
  }

  /* ---------- Scroll reveal ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll(".faq-item").forEach(function (item) {
    var btn = item.querySelector(".faq-trigger");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var open = item.dataset.open === "true";
      // close siblings for a clean single-open accordion
      document.querySelectorAll('.faq-item[data-open="true"]').forEach(function (other) {
        if (other !== item) {
          other.dataset.open = "false";
          var ob = other.querySelector(".faq-trigger");
          if (ob) ob.setAttribute("aria-expanded", "false");
        }
      });
      item.dataset.open = open ? "false" : "true";
      btn.setAttribute("aria-expanded", open ? "false" : "true");
    });
  });

  /* ---------- Insights filter ---------- */
  var filterBtns = document.querySelectorAll(".filter-btn");
  var cards = document.querySelectorAll(".insight-card");
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var cat = btn.dataset.filter;
      filterBtns.forEach(function (b) {
        var active = b === btn;
        b.dataset.active = active ? "true" : "false";
        b.setAttribute("aria-pressed", active ? "true" : "false");
      });
      cards.forEach(function (card) {
        var match = cat === "all" || card.dataset.cat === cat;
        card.style.display = match ? "" : "none";
      });
    });
  });

  /* ---------- Consultation form ---------- */
  var form = document.getElementById("consult-form");
  if (form) {
    var submitBtn = form.querySelector('[type="submit"]');
    var successBox = document.getElementById("form-success");

    function validateField(el) {
      var valid = true;
      if (el.type === "checkbox") {
        valid = el.checked;
      } else {
        valid = el.value.trim().length > 0;
        if (valid && el.name === "phone") {
          valid = /[0-9]{2,}[-\s]?[0-9]{3,}/.test(el.value);
        }
      }
      el.setAttribute("aria-invalid", valid ? "false" : "true");
      return valid;
    }

    form.querySelectorAll("[required]").forEach(function (el) {
      el.addEventListener("blur", function () { validateField(el); });
      el.addEventListener("input", function () {
        if (el.getAttribute("aria-invalid") === "true") validateField(el);
      });
      el.addEventListener("change", function () {
        if (el.type === "checkbox" || el.tagName === "SELECT") validateField(el);
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var allValid = true;
      form.querySelectorAll("[required]").forEach(function (el) {
        if (!validateField(el)) allValid = false;
      });
      if (!allValid) {
        var firstInvalid = form.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      // Loading state (no backend — simulated submission)
      submitBtn.disabled = true;
      submitBtn.dataset.loading = "true";
      var original = submitBtn.textContent;
      submitBtn.textContent = "전송 중…";

      window.setTimeout(function () {
        submitBtn.dataset.loading = "false";
        submitBtn.textContent = original;
        submitBtn.disabled = false;
        form.reset();
        form.querySelectorAll('[aria-invalid="true"]').forEach(function (el) {
          el.setAttribute("aria-invalid", "false");
        });
        if (successBox) {
          successBox.dataset.show = "true";
          successBox.focus();
          window.setTimeout(function () { successBox.dataset.show = "false"; }, 7000);
        }
      }, 1100);
    });
  }
})();
