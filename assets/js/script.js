(function () {
  "use strict";

  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector("#site-nav");
  var toggleLabel = toggle ? toggle.querySelector(".sr-only") : null;
  var form = document.querySelector("#connect-form");
  var desktopNav = window.matchMedia("(min-width: 1241px)");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function setMenu(open) {
    if (!toggle || !nav) {
      return;
    }

    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");

    if (toggleLabel) {
      toggleLabel.textContent = open ? "Закрыть меню" : "Открыть меню";
    }
  }

  function onScroll() {
    if (!header) {
      return;
    }

    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      setMenu(!nav.classList.contains("is-open"));
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        setMenu(false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        setMenu(false);
      }
    });

    desktopNav.addEventListener("change", function (event) {
      if (event.matches) {
        setMenu(false);
      }
    });
  }

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  function clearHash() {
    if (window.location.hash && window.history.replaceState) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }

  function smoothScrollTo(target) {
    var headerOffset = 90;
    var start = window.scrollY || window.pageYOffset;
    var end = target.getBoundingClientRect().top + start - headerOffset;
    var distance = end - start;

    if (reduceMotion.matches || Math.abs(distance) < 2) {
      window.scrollTo({ top: end, behavior: "auto" });
      return;
    }

    var duration = Math.min(1000, Math.max(500, Math.abs(distance) * 0.4));
    var startTime = null;

    function step(now) {
      if (startTime === null) {
        startTime = now;
      }

      var progress = Math.min(1, (now - startTime) / duration);
      var eased = progress < 0.5
        ? 4 * progress * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 3) / 2;

      window.scrollTo({ top: start + distance * eased, behavior: "auto" });

      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    }

    window.requestAnimationFrame(step);
  }

  document.addEventListener("click", function (event) {
    var link = event.target.closest('a[href^="#"]');

    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }

    var id = link.getAttribute("href").slice(1);
    var target = id ? document.getElementById(id) : null;

    if (!target) {
      return;
    }

    event.preventDefault();
    setMenu(false);
    smoothScrollTo(target);

    if (event.detail === 0) {
      if (!target.hasAttribute("tabindex")) {
        target.setAttribute("tabindex", "-1");
      }
      target.focus({ preventScroll: true });
    }

    clearHash();
  });

  if (window.location.hash) {
    window.addEventListener("load", clearHash);
  }

  var revealItems = document.querySelectorAll(".reveal");

  if (reduceMotion.matches || !("IntersectionObserver" in window)) {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  } else {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) {
            return;
          }

          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -10% 0px" }
    );

    revealItems.forEach(function (item) {
      observer.observe(item);
    });
  }

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var success = document.querySelector("#form-success");
      form.reset();

      if (!success) {
        return;
      }

      success.hidden = false;
      success.focus();
    });
  }
})();
