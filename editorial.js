/* ============================================================================
   Keystone Planning Partners — Editorial Interactions (v7)
   Powers scalable Perspectives archive filtering and Article reading progress
   + active left-rail Contents scroll-spy. Zero dependencies.
   ============================================================================ */
(function () {
  "use strict";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $all(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }

  /* 1. Perspectives Hub: Topic + Format live filtering */
  var filterBtns = $all("[data-filter]");
  var filterableItems = $all("[data-topic]");
  var emptyState = document.querySelector("[data-empty]");
  var countEl = document.querySelector("[data-count]");

  if (filterBtns.length && filterableItems.length) {
    var applyFilter = function (key) {
      var shown = 0;
      filterableItems.forEach(function (item) {
        var match =
          key === "all" ||
          item.getAttribute("data-topic") === key ||
          item.getAttribute("data-format") === key;
        item.hidden = !match;
        item.classList.remove("is-shown");
        if (match) {
          shown++;
          if (!reduced) {
            void item.offsetWidth;
            item.classList.add("is-shown");
          }
        }
      });
      if (emptyState) emptyState.hidden = shown > 0;
      if (countEl) {
        countEl.textContent =
          "Showing " + shown + (shown === 1 ? " resource" : " resources");
      }
    };

    filterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var key = btn.getAttribute("data-filter") || "all";
        filterBtns.forEach(function (b) {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        applyFilter(key);
      });
    });
  }

  /* 2. Article Page: Top reading progress hairline */
  var progressBar = document.querySelector("[data-read-progress]");
  var artBody = document.querySelector(".art-body");

  if (progressBar && artBody) {
    var updateProgress = function () {
      var rect = artBody.getBoundingClientRect();
      var p = Math.max(0, Math.min(1, (window.innerHeight * 0.45 - rect.top) / Math.max(1, rect.height)));
      progressBar.style.setProperty("--read", p.toFixed(4));
    };
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    updateProgress();
  }

  /* 3. Article Page: Left-rail Contents active scroll-spy */
  var tocLinks = $all('.art-toc a[href^="#"]');
  if (tocLinks.length) {
    var targets = tocLinks.map(function (a) {
      return document.getElementById(a.getAttribute("href").slice(1));
    });

    var updateToc = function () {
      var activeIdx = 0;
      var probe = window.innerHeight * 0.34;
      targets.forEach(function (el, idx) {
        if (el && el.getBoundingClientRect().top <= probe) {
          activeIdx = idx;
        }
      });
      tocLinks.forEach(function (a, idx) {
        if (idx === activeIdx) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
    };

    window.addEventListener("scroll", updateToc, { passive: true });
    window.addEventListener("resize", updateToc);
    updateToc();
  }
})();
