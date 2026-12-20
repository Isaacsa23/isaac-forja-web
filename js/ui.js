/**
 * ISAAC FORJA — Interacciones Estructurales de Interfaz
 * Control de Navbar fija, menú móvil accesible, sección activa y revelación sobria.
 */
(function () {
  "use strict";

  function initNavigation() {
    var header = document.querySelector(".site-header");
    var toggle = document.querySelector(".menu-toggle");
    var nav = document.getElementById("primary-navigation");
    var navLinks = document.querySelectorAll(".nav-link");

    function updateHeaderScroll() {
      if (!header) return;
      if (window.scrollY > 20) {
        header.classList.add("is-scrolled");
      } else {
        header.classList.remove("is-scrolled");
      }
    }

    function closeMenu() {
      if (!toggle || !nav) return;
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Abrir menú de navegación");
      nav.classList.remove("is-open");
    }

    if (toggle && nav) {
      toggle.addEventListener("click", function () {
        var expanded = toggle.getAttribute("aria-expanded") === "true";
        if (expanded) {
          closeMenu();
        } else {
          toggle.setAttribute("aria-expanded", "true");
          toggle.setAttribute("aria-label", "Cerrar menú de navegación");
          nav.classList.add("is-open");
        }
      });

      nav.querySelectorAll("a").forEach(function (anchor) {
        anchor.addEventListener("click", closeMenu);
      });

      document.addEventListener("keydown", function (ev) {
        if (ev.key === "Escape") closeMenu();
      });
    }

    window.addEventListener("scroll", updateHeaderScroll, { passive: true });
    updateHeaderScroll();

    // Resaltado de sección activa en la barra de navegación
    var sections = document.querySelectorAll("main section[id]");
    if ("IntersectionObserver" in window && sections.length && navLinks.length) {
      var sectionObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            var id = entry.target.getAttribute("id");
            navLinks.forEach(function (link) {
              var isMatch = link.getAttribute("href") === "#" + id;
              link.classList.toggle("is-active", isMatch);
            });
          });
        },
        { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
      );

      sections.forEach(function (section) {
        sectionObserver.observe(section);
      });
    }
  }

  function initReveal() {
    var elements = document.querySelectorAll("[data-reveal]");
    if (!elements.length) return;

    var reducedMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion || !("IntersectionObserver" in window)) {
      elements.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }

    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    elements.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  function initCurrentYear() {
    var yearNode = document.getElementById("current-year");
    if (yearNode) {
      yearNode.textContent = String(new Date().getFullYear());
    }
  }

  function initSheetLightbox() {
    var modal = document.getElementById("sheet-lightbox");
    var modalImg = document.getElementById("sheet-lightbox-img");
    var modalTitle = document.getElementById("sheet-lightbox-title");
    var closeBtn = document.getElementById("sheet-lightbox-close");
    var scrollBox = document.getElementById("sheet-lightbox-scroll");

    if (!modal || !modalImg) return;

    function openSheet(src, alt, title) {
      modalImg.setAttribute("src", src);
      modalImg.setAttribute("alt", alt || title || "Lámina de caso de estudio");
      if (modalTitle) {
        modalTitle.textContent = title || "Caso de Estudio — ISAAC FORJA";
      }
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      if (scrollBox) scrollBox.scrollTop = 0;
      if (closeBtn) closeBtn.focus();
    }

    function closeSheet() {
      if (!modal.classList.contains("is-open")) return;
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    }

    document.querySelectorAll("[data-sheet-src]").forEach(function (trigger) {
      trigger.addEventListener("click", function () {
        openSheet(
          trigger.getAttribute("data-sheet-src"),
          trigger.getAttribute("data-sheet-alt"),
          trigger.getAttribute("data-sheet-title")
        );
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener("click", closeSheet);
    }

    if (scrollBox) {
      scrollBox.addEventListener("click", function (ev) {
        if (ev.target === scrollBox) closeSheet();
      });
    }

    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") closeSheet();
    });
  }

  function initMotionCards() {
    var reducedMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var finePointer =
      window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    if (reducedMotion || !finePointer) return;

    var targets = document.querySelectorAll(".hero-blueprint, .service-card__media");
    targets.forEach(function (el) {
      var rafId = null;
      var maxDeg = el.classList.contains("hero-blueprint") ? 3.5 : 4;

      el.addEventListener("mousemove", function (ev) {
        if (rafId) return;
        rafId = window.requestAnimationFrame(function () {
          rafId = null;
          var rect = el.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          var px = (ev.clientX - rect.left) / rect.width - 0.5;
          var py = (ev.clientY - rect.top) / rect.height - 0.5;
          var rotY = (px * maxDeg * 2).toFixed(2);
          var rotX = (-py * maxDeg * 2).toFixed(2);
          el.style.transform =
            "perspective(900px) rotateX(" + rotX + "deg) rotateY(" + rotY + "deg)";
        });
      });

      el.addEventListener("mouseleave", function () {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        el.style.transform = "";
      });
    });
  }

  function initScrollProgress() {
    var bar = document.getElementById("scroll-progress");
    if (!bar) return;

    function updateProgress() {
      var doc = document.documentElement;
      var maxScroll = doc.scrollHeight - doc.clientHeight;
      var ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      bar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    }

    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress, { passive: true });
    updateProgress();
  }

  function initMobileStickyCta() {
    var ctaBar = document.getElementById("mobile-sticky-cta");
    var hero = document.getElementById("inicio");
    var footer = document.querySelector("footer.site-footer");
    if (!ctaBar || !hero || !("IntersectionObserver" in window)) return;

    var heroVisible = true;
    var footerVisible = false;

    function syncVisibility() {
      var shouldShow = !heroVisible && !footerVisible;
      ctaBar.classList.toggle("is-visible", shouldShow);
      ctaBar.setAttribute("aria-hidden", String(!shouldShow));
    }

    var heroObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          heroVisible = entry.isIntersecting;
        });
        syncVisibility();
      },
      { threshold: 0.05 }
    );
    heroObserver.observe(hero);

    if (footer) {
      var footerObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            footerVisible = entry.isIntersecting;
          });
          syncVisibility();
        },
        { threshold: 0.02 }
      );
      footerObserver.observe(footer);
    }

    syncVisibility();
  }

  function initMobileServiceAccordions() {
    var toggles = document.querySelectorAll(".service-mobile-toggle");
    if (!toggles.length) return;

    toggles.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var card = btn.closest(".service-card");
        if (!card) return;
        var expanded = btn.getAttribute("aria-expanded") === "true";
        var nextState = !expanded;
        btn.setAttribute("aria-expanded", String(nextState));
        card.classList.toggle("is-expanded", nextState);
        var label = btn.querySelector(".service-mobile-toggle__label");
        if (label) {
          label.textContent = nextState ? "Ocultar alcance" : "Ver alcance";
        }
      });
    });
  }

  function initFaqAccordion() {
    var triggers = document.querySelectorAll(".faq-trigger");
    if (!triggers.length) return;

    triggers.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var currentItem = btn.closest(".faq-item");
        if (!currentItem) return;
        var wasOpen = btn.getAttribute("aria-expanded") === "true";

        triggers.forEach(function (otherBtn) {
          var otherItem = otherBtn.closest(".faq-item");
          otherBtn.setAttribute("aria-expanded", "false");
          if (otherItem) otherItem.classList.remove("is-open");
        });

        if (!wasOpen) {
          btn.setAttribute("aria-expanded", "true");
          currentItem.classList.add("is-open");
        }
      });
    });
  }

  function initRoadmaps() {
    var toggles = document.querySelectorAll(".roadmap-toggle");
    if (!toggles.length) return;

    toggles.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var isExpanded = btn.getAttribute("aria-expanded") === "true";
        var targetId = btn.getAttribute("aria-controls");
        var panel = targetId ? document.getElementById(targetId) : null;
        if (!panel) return;

        btn.setAttribute("aria-expanded", String(!isExpanded));
        panel.hidden = isExpanded;
        btn.classList.toggle("is-open", !isExpanded);
      });
    });
  }

  window.ISAAC_FORJA = window.ISAAC_FORJA || {};
  window.ISAAC_FORJA.initUI = function () {
    initNavigation();
    initScrollProgress();
    initReveal();
    initCurrentYear();
    initSheetLightbox();
    initMotionCards();
    initRoadmaps();
    initMobileServiceAccordions();
    initFaqAccordion();
    initMobileStickyCta();
  };
})();
