(function () {
  "use strict";

  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector("#site-nav");
  var toggleLabel = toggle ? toggle.querySelector(".sr-only") : null;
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

    function onDesktopNav(event) {
      if (event.matches) {
        setMenu(false);
      }
    }

    if (desktopNav.addEventListener) {
      desktopNav.addEventListener("change", onDesktopNav);
    } else if (desktopNav.addListener) {
      desktopNav.addListener(onDesktopNav);
    }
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

    var duration = Math.min(420, Math.max(180, Math.abs(distance) * 0.22));
    var startTime = null;

    function step(now) {
      if (startTime === null) {
        startTime = now;
      }

      var progress = Math.min(1, (now - startTime) / duration);
      var eased = 1 - Math.pow(1 - progress, 3);

      window.scrollTo({ top: start + distance * eased, behavior: "auto" });

      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    }

    window.requestAnimationFrame(step);
  }

  var connectModal = document.getElementById("connect-modal");

  function openConnectModal(opener) {
    if (!connectModal || typeof connectModal.showModal !== "function") {
      return false;
    }

    var modalForm = connectModal.querySelector("[data-connect-form]");
    var success = modalForm && modalForm.querySelector(".form-success");
    if (modalForm && success && !success.hidden) {
      modalForm.reset();
      success.hidden = true;
    }

    connectModal._opener = opener;
    if (!connectModal.open) {
      connectModal.showModal();
    }
    return true;
  }

  if (connectModal) {
    connectModal.addEventListener("click", function (event) {
      if (event.target === connectModal) {
        connectModal.close();
      }
    });

    var closeConnect = connectModal.querySelector("[data-connect-close]");
    if (closeConnect) {
      closeConnect.addEventListener("click", function () {
        connectModal.close();
      });
    }

    connectModal.addEventListener("close", function () {
      if (connectModal._opener && connectModal._opener.focus) {
        connectModal._opener.focus();
      }
    });
  }

  document.addEventListener("click", function (event) {
    var connectOpener = event.target.closest("[data-connect-open]");

    if (connectOpener && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && openConnectModal(connectOpener)) {
      event.preventDefault();
      setMenu(false);
      return;
    }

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
      try {
        target.focus({ preventScroll: true });
      } catch (error) {
        target.focus();
      }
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

  var carousel = document.querySelector("[data-carousel]");

  if (carousel) {
    var track = carousel.querySelector(".carousel-track");
    var prevBtn = carousel.querySelector("[data-carousel-prev]");
    var nextBtn = carousel.querySelector("[data-carousel-next]");
    var status = carousel.querySelector(".carousel-status");
    var slides = track.querySelectorAll(".carousel-card");
    var dots = carousel.querySelectorAll(".carousel-dot");

    var hoverPaused = false;
    var autoTimer = 0;
    var drag = { active: false, startX: 0, scrollLeft: 0, moved: false };

    function slideStep() {
      return track.clientWidth || 1;
    }

    function currentIndex() {
      var index = Math.round(track.scrollLeft / slideStep());
      if (index < 0) {
        index = 0;
      }
      if (index > slides.length - 1) {
        index = slides.length - 1;
      }
      return index;
    }

    function updateCarousel() {
      var index = currentIndex();
      status.textContent = (index + 1) + " из " + slides.length;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle("is-active", slideIndex === index);
      });
      dots.forEach(function (dot, dotIndex) {
        var active = dotIndex === index;
        dot.classList.toggle("is-active", active);
        if (active) {
          dot.setAttribute("aria-current", "true");
        } else {
          dot.removeAttribute("aria-current");
        }
      });
    }

    function goTo(index) {
      var count = slides.length;
      var next = ((index % count) + count) % count;
      track.scrollTo({
        left: next * slideStep(),
        behavior: reduceMotion.matches ? "auto" : "smooth"
      });
    }

    function stopAuto() {
      window.clearInterval(autoTimer);
      autoTimer = 0;
    }

    function startAuto() {
      stopAuto();
      if (reduceMotion.matches || hoverPaused || drag.active || slides.length < 2) {
        return;
      }
      autoTimer = window.setInterval(function () {
        goTo(currentIndex() + 1);
      }, 3000);
    }

    prevBtn.addEventListener("click", function () {
      goTo(currentIndex() - 1);
      startAuto();
    });
    nextBtn.addEventListener("click", function () {
      goTo(currentIndex() + 1);
      startAuto();
    });
    dots.forEach(function (dot, dotIndex) {
      dot.addEventListener("click", function () {
        goTo(dotIndex);
        startAuto();
      });
    });
    track.addEventListener("scroll", updateCarousel, { passive: true });
    window.addEventListener("resize", updateCarousel);
    carousel.addEventListener("mouseenter", function () {
      hoverPaused = true;
      stopAuto();
    });
    carousel.addEventListener("mouseleave", function () {
      hoverPaused = false;
      startAuto();
    });
    updateCarousel();
    startAuto();

    track.querySelectorAll("img").forEach(function (img) {
      img.draggable = false;
    });

    track.addEventListener("pointerdown", function (event) {
      if (event.pointerType !== "mouse" || event.button !== 0) {
        return;
      }
      drag.active = true;
      drag.moved = false;
      drag.startX = event.clientX;
      drag.scrollLeft = track.scrollLeft;
      stopAuto();
      track.classList.add("is-dragging");
      track.setPointerCapture(event.pointerId);
    });

    track.addEventListener("pointermove", function (event) {
      if (!drag.active) {
        return;
      }
      var delta = event.clientX - drag.startX;
      if (Math.abs(delta) > 4) {
        drag.moved = true;
      }
      track.scrollLeft = drag.scrollLeft - delta;
    });

    function endDrag() {
      if (!drag.active) {
        return;
      }
      drag.active = false;
      track.classList.remove("is-dragging");
      if (!drag.moved) {
        startAuto();
        return;
      }
      var index = Math.round(track.scrollLeft / slideStep());
      if (index < 0) {
        index = 0;
      }
      if (index > slides.length - 1) {
        index = slides.length - 1;
      }
      track.scrollTo({
        left: index * slideStep(),
        behavior: reduceMotion.matches ? "auto" : "smooth"
      });
      startAuto();
    }

    track.addEventListener("pointerup", endDrag);
    track.addEventListener("pointercancel", endDrag);
  }

  document.querySelectorAll("[data-connect-form]").forEach(function (connectForm) {
    connectForm.addEventListener("submit", function (event) {
      event.preventDefault();

      var success = connectForm.querySelector(".form-success");
      connectForm.reset();

      if (!success) {
        return;
      }

      success.hidden = false;
      success.focus();
    });
  });
})();
