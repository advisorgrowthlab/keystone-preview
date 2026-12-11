/* ============================================================================
   Keystone Planning Partners — v5 Interactive Motion & Architecture Engine
   Zero build steps, zero lock-in: Lenis smooth scroll + unified rAF loop.
   ============================================================================ */
(function () {
  "use strict";

  var html = document.documentElement;
  var reducedMotion =
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    /state=final/.test(window.location.search);

  if (!reducedMotion) {
    html.classList.add("js-motion");
  }

  function clamp(v, min, max) {
    var lo = min === undefined ? 0 : min;
    var hi = max === undefined ? 1 : max;
    return Math.max(lo, Math.min(hi, v));
  }

  function win(p, a, b) {
    return clamp((p - a) / Math.max(0.0001, b - a), 0, 1);
  }

  function easeOutCubic(t) {
    t = clamp(t, 0, 1);
    return 1 - Math.pow(1 - t, 3);
  }

  function isMobile() {
    return window.innerWidth <= 900;
  }

  /* ------------------------------------------------------------------------
     1. LENIS SMOOTH SCROLL (Desktop non-reduced-motion only)
     ------------------------------------------------------------------------ */
  var lenis = null;
  if (!reducedMotion && typeof window.Lenis === "function") {
    lenis = new window.Lenis({
      lerp: 0.10,
      smoothWheel: true,
      wheelMultiplier: 0.98
    });
  }

  function smoothScrollToY(targetY) {
    if (lenis && !reducedMotion) {
      lenis.scrollTo(targetY, { duration: 0.95 });
    } else {
      window.scrollTo({ top: targetY, behavior: reducedMotion ? "auto" : "smooth" });
    }
  }

  /* ------------------------------------------------------------------------
     2. CASTORO TITLING MASTHEAD FIT + SAFE TOP ROOM (Zero top-edge clipping)
     ------------------------------------------------------------------------ */
  var mast = document.getElementById("masthead-band");
  var mastWord = document.getElementById("masthead-word");
  var header = document.getElementById("site-header");
  var hero = document.getElementById("hero");

  function fitMasthead() {
    if (!mast || !mastWord) return;
    var padX = parseFloat(getComputedStyle(mast).paddingLeft) * 2;
    var availW = mast.clientWidth - padX;
    if (availW <= 0) return;

    var spans = mastWord.querySelectorAll("span");
    for (var pass = 0; pass < 3; pass++) {
      var cur = parseFloat(getComputedStyle(mastWord).fontSize) || 140;
      var natural = 0;
      spans.forEach(function (sp) {
        natural += sp.getBoundingClientRect().width;
      });
      if (natural > 0) {
        var next = Math.max(40, Math.min(260, (cur * availW) / natural));
        mastWord.style.fontSize = next.toFixed(1) + "px";
      }
    }

    var fs = parseFloat(mastWord.style.fontSize) || 140;
    try {
      var cs = getComputedStyle(mastWord);
      var ctx = document.createElement("canvas").getContext("2d");
      ctx.font = cs.fontWeight + " " + fs + "px " + cs.fontFamily;
      var m = ctx.measureText("KEYSTONE");
      var lh = parseFloat(cs.lineHeight) || fs * 0.78;
      var over =
        m.actualBoundingBoxAscent -
        ((lh - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent);
      var minPad = window.innerWidth > 900 ? (window.innerHeight <= 780 ? 16 : 22) : 22;
      mast.style.paddingTop = Math.round(minPad + Math.max(0, over)) + "px";
    } catch (_e) {
      mast.style.paddingTop = "22px";
    }

    var navH = header ? header.offsetHeight : 68;
    html.style.setProperty("--top", Math.round(mast.offsetHeight + navH) + "px");
  }

  if (mastWord) {
    mastWord.querySelectorAll("span").forEach(function (sp, idx) {
      sp.style.transitionDelay = Math.abs(idx - 3.5) * 65 + "ms";
    });
  }

  /* ------------------------------------------------------------------------
     3. HERO 9-WEDGE KEYSTONE IRIS REVEAL + COMPACT STORY VIDEO SQUARE
     ------------------------------------------------------------------------ */
  var heroMedia = document.getElementById("hero-media");
  var heroSqVideo = document.getElementById("hero-square-video");

  function polar(cx, cy, a, R) {
    return (cx + Math.cos(a) * R).toFixed(2) + "% " + (cy - Math.sin(a) * R).toFixed(2) + "%";
  }

  function buildHeroWedges() {
    if (!heroMedia || reducedMotion) return;
    var n = 9;
    var cx = 50;
    var cy = 108;
    var R = 260;
    var C = cx + "% " + cy + "%";
    var cover = document.createElement("div");
    cover.className = "wedge-cover";
    cover.setAttribute("aria-hidden", "true");

    for (var i = 0; i < n; i++) {
      var a0 = Math.PI - (Math.PI * i) / n;
      var a1 = Math.PI - (Math.PI * (i + 1)) / n;
      var el = document.createElement("i");
      var full =
        "polygon(" +
        C +
        ", " +
        polar(cx, cy, a0 + (i === 0 ? 0.6 : 0), R) +
        ", " +
        polar(cx, cy, a1 - (i === n - 1 ? 0.6 : 0), R) +
        ")";
      var mid = i < (n - 1) / 2 ? a0 + (i === 0 ? 0.6 : 0) : a1 - (i === n - 1 ? 0.6 : 0);
      if (i === (n - 1) / 2) mid = (a0 + a1) / 2;
      var shut = "polygon(" + C + ", " + polar(cx, cy, mid, R) + ", " + polar(cx, cy, mid, R) + ")";
      el.style.clipPath = full;
      el.dataset.shut = shut;
      var order = Math.abs(i - (n - 1) / 2);
      el.style.transitionDelay = (n / 2 - order) * 78 + "ms";
      if (i === (n - 1) / 2) el.className = "crown";
      cover.appendChild(el);
    }
    heroMedia.appendChild(cover);
  }

  var heroOpened = false;
  function openHeroSequence() {
    if (heroOpened) return;
    heroOpened = true;
    if (mast) mast.classList.add("is-in");
    if (hero) hero.classList.add("is-in");
    if (heroMedia) {
      heroMedia.classList.add("is-open");
      var items = heroMedia.querySelectorAll(".wedge-cover i");
      items.forEach(function (el) {
        el.style.clipPath = el.dataset.shut;
        if (el.classList.contains("crown")) {
          setTimeout(function () {
            el.classList.add("is-fade");
          }, 240);
        }
      });
      setTimeout(function () {
        var cover = heroMedia.querySelector(".wedge-cover");
        if (cover) cover.remove();
      }, 1750);
    }
  }

  buildHeroWedges();

  if (heroSqVideo) {
    if (reducedMotion) {
      heroSqVideo.removeAttribute("autoplay");
      heroSqVideo.removeAttribute("loop");
      heroSqVideo.preload = "none";
    } else {
      heroSqVideo.muted = true;
      var vp = heroSqVideo.play();
      if (vp && typeof vp.catch === "function") vp.catch(function () {});
    }
  }

  fitMasthead();
  window.addEventListener("resize", fitMasthead);
  window.addEventListener("load", function () {
    fitMasthead();
    openHeroSequence();
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.load('400 100px "Castoro Titling"').then(fitMasthead).catch(function () {});
    document.fonts.ready.then(function () {
      fitMasthead();
      requestAnimationFrame(openHeroSequence);
    });
  }
  setTimeout(openHeroSequence, 220);

  /* ------------------------------------------------------------------------
     4. WHOLE-PAGE COLOR CHANGE + NAV PROGRESS + STONEWORK PARALLAX
     ------------------------------------------------------------------------ */
  var surfaces = Array.prototype.slice.call(document.querySelectorAll("[data-surface]"));
  var stonework = document.getElementById("stonework");

  function updateGroundAndChrome() {
    var probe = window.innerHeight * 0.34;
    var activeGround = html.getAttribute("data-ground") || "obsidian";
    for (var i = 0; i < surfaces.length; i++) {
      var rect = surfaces[i].getBoundingClientRect();
      if (rect.top <= probe && rect.bottom > probe) {
        activeGround = surfaces[i].getAttribute("data-surface") || "obsidian";
        break;
      }
    }
    if (window.scrollY < 40 && surfaces.length > 0) {
      activeGround = surfaces[0].getAttribute("data-surface") || "obsidian";
    }
    if (html.getAttribute("data-ground") !== activeGround) {
      html.setAttribute("data-ground", activeGround);
    }

    if (header) {
      if (mast) {
        header.classList.toggle("is-solo", mast.getBoundingClientRect().bottom < 0);
      } else {
        header.classList.add("is-solo");
      }
      var maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      var sp = maxScroll > 0 ? clamp(window.scrollY / maxScroll, 0, 1) : 0;
      header.style.setProperty("--sp", sp.toFixed(4));
    }

    if (stonework && !reducedMotion) {
      var offset = -(window.scrollY * 0.16) % 240;
      stonework.style.transform = "translate3d(0, " + offset.toFixed(1) + "px, 0)";
    }
  }

  /* ------------------------------------------------------------------------
     5. FASTER 4-BEAT ASSEMBLING 3D CARVED LIMESTONE KEYSTONE (185svh track)
     ------------------------------------------------------------------------ */
  var assemblyTrack = document.querySelector(".keystone-assembly-track");
  var canvas3d = document.getElementById("keystone-3d-canvas");
  var ctx3d = canvas3d ? canvas3d.getContext("2d") : null;
  var railFill = document.getElementById("keystone-rail-fill");
  var stageReadout = document.getElementById("keystone-stage-readout");
  var assemblyTabs = Array.prototype.slice.call(document.querySelectorAll(".assembly-tab"));
  var assemblyBeats = Array.prototype.slice.call(document.querySelectorAll(".assembly-beat"));

  var TOTAL_FRAMES = 90;
  var frames3d = new Array(TOTAL_FRAMES);
  var currentFrameFloat = 0;
  var targetFrameFloat = 0;
  var lastDrawnIdx = -1;
  var activeBeatIdx = 0;
  var beatLabels = [
    "Stage 1 of 4 · Separate advisers",
    "Stage 2 of 4 · Alignment",
    "Stage 3 of 4 · The keystone",
    "Stage 4 of 4 · Built to last"
  ];
  var beatScrollStops = [0.02, 0.36, 0.64, 0.96];

  function frameUrl(idx) {
    var folder = window.innerWidth <= 960 ? "assets/keystone-3d-m" : "assets/keystone-3d";
    var num = idx < 10 ? "0" + idx : String(idx);
    return folder + "/f" + num + ".webp";
  }

  function loadFrame(idx) {
    if (frames3d[idx]) return;
    var img = new Image();
    img.decoding = "async";
    img.onload = function () {
      frames3d[idx] = img;
      if (idx === 0 && lastDrawnIdx < 0) draw3dFrame(0);
    };
    img.src = frameUrl(idx);
  }

  function preloadKeystoneFrames() {
    if (reducedMotion || isMobile() || !canvas3d) return;
    [0, 34, 56, 86, 89].forEach(loadFrame);
    setTimeout(function () {
      for (var i = 0; i < TOTAL_FRAMES; i += 4) loadFrame(i);
    }, 90);
    setTimeout(function () {
      for (var i = 0; i < TOTAL_FRAMES; i++) loadFrame(i);
    }, 320);
  }

  function findNearestLoaded(idx) {
    if (frames3d[idx]) return frames3d[idx];
    for (var d = 1; d < TOTAL_FRAMES; d++) {
      if (idx - d >= 0 && frames3d[idx - d]) return frames3d[idx - d];
      if (idx + d < TOTAL_FRAMES && frames3d[idx + d]) return frames3d[idx + d];
    }
    return null;
  }

  function draw3dFrame(idx) {
    if (!ctx3d || !canvas3d) return;
    var img = findNearestLoaded(idx);
    if (!img) return;
    ctx3d.clearRect(0, 0, canvas3d.width, canvas3d.height);
    ctx3d.drawImage(img, 0, 0, canvas3d.width, canvas3d.height);
    lastDrawnIdx = idx;
  }

  function setActiveAssemblyBeat(idx) {
    if (idx === activeBeatIdx) return;
    activeBeatIdx = idx;
    assemblyTabs.forEach(function (btn, j) {
      btn.setAttribute("aria-selected", j === idx ? "true" : "false");
    });
    assemblyBeats.forEach(function (el, j) {
      el.classList.toggle("is-active", j === idx);
    });
    if (stageReadout) {
      stageReadout.textContent = beatLabels[idx] || beatLabels[0];
    }
  }

  assemblyTabs.forEach(function (btn, idx) {
    btn.addEventListener("click", function () {
      if (!assemblyTrack || isMobile() || reducedMotion) return;
      var navH = header ? header.offsetHeight : 68;
      var trackTop = assemblyTrack.getBoundingClientRect().top + window.scrollY - navH;
      var travel = Math.max(1, assemblyTrack.offsetHeight - (window.innerHeight - navH));
      smoothScrollToY(trackTop + travel * beatScrollStops[idx]);
    });
  });

  function tickKeystoneAssembly() {
    if (!assemblyTrack || isMobile() || reducedMotion) return;
    var navH = header ? header.offsetHeight : 68;
    var rect = assemblyTrack.getBoundingClientRect();
    var travel = Math.max(1, rect.height - (window.innerHeight - navH));
    var p = clamp((navH - rect.top) / travel, 0, 1);

    targetFrameFloat = p * (TOTAL_FRAMES - 1);
    currentFrameFloat += (targetFrameFloat - currentFrameFloat) * 0.36;
    if (Math.abs(targetFrameFloat - currentFrameFloat) < 0.12) {
      currentFrameFloat = targetFrameFloat;
    }

    var idx = Math.round(clamp(currentFrameFloat, 0, TOTAL_FRAMES - 1));
    if (idx !== lastDrawnIdx) {
      draw3dFrame(idx);
    }

    if (railFill) {
      railFill.style.width = (8 + p * 92).toFixed(1) + "%";
    }

    var beat = 0;
    if (p >= 0.72) beat = 3;
    else if (p >= 0.46) beat = 2;
    else if (p >= 0.21) beat = 1;
    setActiveAssemblyBeat(beat);
  }

  preloadKeystoneFrames();

  /* ------------------------------------------------------------------------
     6. WHAT WE DO — A5 SCROLL-THROUGH 6-STONE ASSEMBLING KEYSTONE ARCH SVG
     ------------------------------------------------------------------------ */
  var SERVICES = [
    {
      t: "Business value and exit",
      p: "A fresh value every year, and a written plan for when and how you step away—whether selling to an outside buyer, your team, or family.",
      g: [
        "An updated business valuation every year",
        "Exit paths compared side by side on after-tax proceeds",
        "A transition timeline working backward from closing"
      ]
    },
    {
      t: "Financial planning",
      p: "One written blueprint uniting your personal cash flow, tax posture, family goals, and operating business under a single table.",
      g: [
        "One living written plan reviewed every year",
        "Cash flow and multi-year tax architecture together",
        "Major financial moves sequenced in the right order"
      ]
    },
    {
      t: "Investment management",
      p: "Portfolios built around your written plan, liquidity calendar, and post-exit spending horizon—never chasing headlines.",
      g: [
        "A written investment policy statement tied to your goals",
        "Disciplined, low-cost, tax-aware core allocation",
        "Scheduled rebalancing and liquidity management"
      ]
    },
    {
      t: "Company retirement plans",
      p: "Corporate 401(k), cash-balance, and executive plans built to retain key leaders and strengthen tax efficiency.",
      g: [
        "Plan design focused on owner and executive retention",
        "Clear education and support for your employees",
        "Ongoing fiduciary investment oversight"
      ]
    },
    {
      t: "Estate and family stewardship",
      p: "We sit directly with your estate attorney so trust titling, gifting, and family fairness match the written plan.",
      g: [
        "Trust funding and beneficiary alignment with legal counsel",
        "Fairness frameworks for children inside and outside the business",
        "Calm preparation for spouses and the next generation"
      ]
    },
    {
      t: "Insurance and protection",
      p: "Objective review of the risks that could fracture an operating company or household before a transition completes.",
      g: [
        "Buy-sell funding and key-person protection reviews",
        "Personal life, disability, and liability coverage audits",
        "Annual updates as business value and net worth grow"
      ]
    }
  ];

  var svcSection = document.getElementById("services");
  var vStage = document.getElementById("vstage");
  var vList = document.getElementById("vlist");
  var vPanel = document.getElementById("vpanel");
  var vArc = document.getElementById("varc");
  var vNum = document.getElementById("vn");
  var vTitle = document.getElementById("vt");
  var vDesc = document.getElementById("vp");
  var vGet = document.getElementById("vg");
  var vPrev = document.getElementById("vprev");
  var vNext = document.getElementById("vnext");

  var vItems = [];
  var vStones = [];
  var vGroups = [];
  var vKeystoneGroup = null;
  var vCur = -1;
  var vPick = -1;
  var vTimer = null;

  var SVG_NS = "http://www.w3.org/2000/svg";
  var DEG = Math.PI / 180;

  function svgEl(tag, attrs, parent) {
    var node = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs).forEach(function (k) {
      node.setAttribute(k, attrs[k]);
    });
    if (parent) parent.appendChild(node);
    return node;
  }

  function arcPt(a, r, cx, cy) {
    return (cx + Math.cos(a) * r).toFixed(1) + " " + (cy - Math.sin(a) * r).toFixed(1);
  }

  function arcStonePath(a0, a1, ri, ro, cx, cy) {
    return (
      "M" +
      arcPt(a0, ro, cx, cy) +
      " A" +
      ro +
      " " +
      ro +
      " 0 0 1 " +
      arcPt(a1, ro, cx, cy) +
      " L" +
      arcPt(a1, ri, cx, cy) +
      " A" +
      ri +
      " " +
      ri +
      " 0 0 0 " +
      arcPt(a0, ri, cx, cy) +
      "Z"
    );
  }

  function buildServicesArch() {
    if (!vList || !vArc) return;

    SERVICES.forEach(function (item, idx) {
      var li = document.createElement("li");
      li.tabIndex = 0;
      li.setAttribute("role", "button");
      li.innerHTML =
        '<span class="v-dot" aria-hidden="true"></span>' +
        "<h3>" +
        item.t +
        "</h3>" +
        '<p class="v-mobile-copy">' +
        item.p +
        "</p>";
      li.addEventListener("click", function () {
        goToService(idx);
      });
      li.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          goToService(idx);
        }
      });
      vList.appendChild(li);
      vItems.push(li);
    });

    var cx = 260;
    var cy = 290;
    var ri = 148;
    var ro = 248;
    var angles = [
      [180, 156],
      [156, 132],
      [132, 103],
      [77, 48],
      [48, 24],
      [24, 0]
    ];

    angles.forEach(function (pair) {
      var g = svgEl("g", {}, vArc);
      var mid = ((pair[0] + pair[1]) / 2) * DEG;
      g._dx = Math.cos(mid) * 72;
      g._dy = -Math.sin(mid) * 72;
      vGroups.push(g);
      var path = svgEl(
        "path",
        {
          class: "vs",
          d: arcStonePath((pair[0] - 0.8) * DEG, (pair[1] + 0.8) * DEG, ri, ro, cx, cy)
        },
        g
      );
      vStones.push(path);
    });

    vKeystoneGroup = svgEl("g", {}, vArc);
    svgEl(
      "path",
      {
        class: "vk",
        d: arcStonePath(101 * DEG, 79 * DEG, ri - 5, ro + 22, cx, cy)
      },
      vKeystoneGroup
    );
  }

  function showService(idx) {
    if (idx === vCur || !SERVICES[idx]) return;
    vCur = idx;
    var s = SERVICES[idx];
    vItems.forEach(function (li, j) {
      li.classList.toggle("is-on", j === idx);
    });
    vStones.forEach(function (st, j) {
      st.classList.toggle("is-on", j === idx);
    });
    if (vNum) vNum.textContent = String(idx + 1);

    if (!vPanel) return;
    vPanel.classList.add("is-out");
    clearTimeout(vTimer);
    vTimer = setTimeout(
      function () {
        if (vTitle) vTitle.textContent = s.t;
        if (vDesc) vDesc.textContent = s.p;
        if (vGet) {
          vGet.innerHTML = s.g
            .map(function (line) {
              return "<li>" + line + "</li>";
            })
            .join("");
        }
        vPanel.classList.remove("is-out");
      },
      reducedMotion ? 0 : 180
    );
  }

  function goToService(idx) {
    idx = clamp(idx, 0, SERVICES.length - 1);
    if (isMobile() || !svcSection) {
      showService(idx);
      return;
    }
    var navH = header ? header.offsetHeight : 68;
    var top = svcSection.getBoundingClientRect().top + window.scrollY - navH;
    var travel = Math.max(1, svcSection.offsetHeight - (window.innerHeight - navH));
    vPick = idx;
    showService(idx);
    smoothScrollToY(top + travel * (0.08 + ((idx + 0.5) / SERVICES.length) * 0.84));
  }

  if (vPrev) {
    vPrev.addEventListener("click", function () {
      goToService(vCur - 1);
    });
  }
  if (vNext) {
    vNext.addEventListener("click", function () {
      goToService(vCur + 1);
    });
  }

  var ARCH_ORDER = [0, 5, 1, 4, 2, 3];
  function tickServicesArch() {
    if (!svcSection || !vArc) return;
    var entry = 1;
    if (!reducedMotion) {
      if (isMobile()) {
        var rr = vArc.getBoundingClientRect();
        entry = clamp((window.innerHeight - rr.top) / (window.innerHeight * 0.72), 0, 1);
      } else {
        entry = clamp(1 - svcSection.getBoundingClientRect().top / window.innerHeight, 0, 1);
      }
    }

    ARCH_ORDER.forEach(function (stoneIdx, step) {
      var t = easeOutCubic(win(entry, 0.25 + step * 0.07, 0.55 + step * 0.07));
      var g = vGroups[stoneIdx];
      if (!g) return;
      g.setAttribute("opacity", t.toFixed(3));
      g.setAttribute(
        "transform",
        "translate(" + (g._dx * (1 - t)).toFixed(1) + " " + (g._dy * (1 - t)).toFixed(1) + ")"
      );
    });

    if (vKeystoneGroup) {
      var kt = easeOutCubic(win(entry, 0.74, 0.96));
      vKeystoneGroup.setAttribute("opacity", Math.min(1, kt * 2).toFixed(3));
      vKeystoneGroup.setAttribute("transform", "translate(0 " + (-88 * (1 - kt)).toFixed(1) + ")");
    }
    if (vStage) {
      vStage.style.setProperty("--vcap", win(entry, 0.85, 0.98).toFixed(2));
    }

    if (isMobile() || reducedMotion) return;
    var navH = header ? header.offsetHeight : 68;
    var rect = svcSection.getBoundingClientRect();
    var travel = Math.max(1, rect.height - (window.innerHeight - navH));
    var p = clamp((navH - rect.top) / travel, 0, 1);
    var idx = Math.min(SERVICES.length - 1, Math.floor(win(p, 0.06, 0.94) * SERVICES.length));
    if (vPick >= 0) {
      if (idx === vPick) vPick = -1;
      else return;
    }
    showService(idx);
  }

  buildServicesArch();
  showService(0);

  /* ------------------------------------------------------------------------
     7. BUSINESS VALUATION INTERACTIVE 4-QUESTION SURVEY (Single Survey)
     ------------------------------------------------------------------------ */
  var valForm = document.getElementById("valuation-form");
  var valStatus = document.getElementById("valuation-status");
  var valStrip = document.getElementById("val-brief-strip");
  var summaryInput = document.getElementById("contact-agenda-summary");

  var valState = {
    revenue: "$2M – $10M",
    horizon: "In 3 to 5 years",
    path: "Outside buyer",
    goal: "Annual baseline"
  };

  function syncValuationPreview() {
    if (valStrip) {
      valStrip.innerHTML =
        "<span>" +
        valState.revenue +
        "</span><span>" +
        valState.horizon +
        "</span><span>" +
        valState.path +
        "</span><span>" +
        valState.goal +
        "</span>";
    }
    if (summaryInput) {
      summaryInput.value =
        valState.revenue +
        " · " +
        valState.horizon +
        " · " +
        valState.path +
        " · " +
        valState.goal;
    }
  }

  if (valForm) {
    valForm.querySelectorAll("[data-val-group]").forEach(function (groupEl) {
      var key = groupEl.getAttribute("data-val-group");
      groupEl.addEventListener("click", function (e) {
        var btn = e.target.closest("button.val-opt");
        if (!btn) return;
        valState[key] = btn.getAttribute("data-val") || "";
        groupEl.querySelectorAll("button.val-opt").forEach(function (b) {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        syncValuationPreview();
      });
    });

    valForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (valStatus) {
        valStatus.textContent =
          "Valuation request received (" +
          valState.revenue +
          " · " +
          valState.horizon +
          " · " +
          valState.path +
          "). A Memphis managing partner will reach out within one business day for your confidential 15-minute intake call.";
      }
      valForm.reset();
    });

    syncValuationPreview();
  }

  /* ------------------------------------------------------------------------
     8. SCROLL REVEALS (Rules Grid, Portraits, Beveled Stone Seam)
     ------------------------------------------------------------------------ */
  var rulesGrid = document.getElementById("rules-grid");
  if (rulesGrid) {
    Array.prototype.forEach.call(rulesGrid.children, function (cell, i) {
      cell.style.transitionDelay = i * 65 + "ms";
    });
  }

  var reliefPlates = Array.prototype.slice.call(document.querySelectorAll(".relief-plate"));
  var portraitPops = Array.prototype.slice.call(document.querySelectorAll(".pop-portrait"));
  var closingSeam = document.getElementById("closing-seam");
  var valSection = document.getElementById("valuation");
  var valCopy = document.getElementById("valuation-copy");
  var valPoints = Array.prototype.slice.call(document.querySelectorAll("#valuation-points li"));

  function tickValuationMotion() {
    if (!valSection || !valCopy || reducedMotion) return;
    var rect = valSection.getBoundingClientRect();
    var vh = window.innerHeight || 900;
    var p = clamp((vh * 0.82 - rect.top) / (rect.height + vh * 0.25), 0, 1);

    valCopy.style.setProperty("--vp", (0.14 + p * 0.86).toFixed(3));
    if (!isMobile()) {
      var shift = (0.5 - p) * 26;
      valCopy.style.setProperty("--val-shift", shift.toFixed(1) + "px");
    } else {
      valCopy.style.setProperty("--val-shift", "0px");
    }

    if (valPoints.length) {
      var litIdx = Math.min(valPoints.length - 1, Math.floor(clamp(p * 1.15, 0, 0.999) * valPoints.length));
      valPoints.forEach(function (li, idx) {
        li.classList.toggle("is-lit", idx <= litIdx);
      });
    }
  }

  if (reducedMotion || typeof IntersectionObserver !== "function") {
    if (rulesGrid) rulesGrid.classList.add("is-in");
    if (valCopy) {
      valCopy.classList.add("is-in");
      valCopy.style.setProperty("--vp", "1");
    }
    valPoints.forEach(function (li) {
      li.classList.add("is-lit");
    });
    reliefPlates.forEach(function (p) {
      p.classList.add("is-in");
    });
    portraitPops.forEach(function (p) {
      p.classList.add("is-in");
    });
    if (closingSeam) closingSeam.classList.add("is-open");
  } else {
    var stdIO = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          if (entry.target === closingSeam) entry.target.classList.add("is-open");
          else entry.target.classList.add("is-in");
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.14 }
    );

    if (rulesGrid) stdIO.observe(rulesGrid);
    if (valCopy) stdIO.observe(valCopy);
    reliefPlates.forEach(function (p) {
      stdIO.observe(p);
    });
    if (closingSeam) stdIO.observe(closingSeam);

    var popIO = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          popIO.unobserve(entry.target);
        });
      },
      { threshold: 0, rootMargin: "0px 0px -3% 0px" }
    );
    portraitPops.forEach(function (p) {
      popIO.observe(p);
    });
  }

  /* ------------------------------------------------------------------------
     9. STORY FILM LIGHTBOX, MUTED AUTOPLAY STAGE, MOBILE DRAWER & CONSULT FORM
     ------------------------------------------------------------------------ */
  var storyModal = document.getElementById("story-modal");
  var closeStoryBtn = document.getElementById("close-story-modal");
  var storyModalVideo = document.getElementById("story-modal-video");
  var storyStageVideo = document.getElementById("story-stage-video");
  var lastStoryTrigger = null;

  /* Silent ambient autoplay on Our Story video when scrolled into view */
  if (storyStageVideo) {
    storyStageVideo.muted = true;
    storyStageVideo.defaultMuted = true;
    if (reducedMotion) {
      storyStageVideo.removeAttribute("autoplay");
      storyStageVideo.pause();
    } else if (typeof IntersectionObserver === "function") {
      var storyVideoIO = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              storyStageVideo.muted = true;
              var pr = storyStageVideo.play();
              if (pr && typeof pr.catch === "function") pr.catch(function () {});
            } else {
              storyStageVideo.pause();
            }
          });
        },
        { threshold: 0.15 }
      );
      storyVideoIO.observe(storyStageVideo);
    } else {
      var pr0 = storyStageVideo.play();
      if (pr0 && typeof pr0.catch === "function") pr0.catch(function () {});
    }
  }

  function openStoryModal(triggerEl) {
    if (!storyModal) return;
    lastStoryTrigger = triggerEl || null;
    storyModal.classList.add("is-open");
    storyModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (lenis && typeof lenis.stop === "function") lenis.stop();
    if (storyStageVideo) storyStageVideo.pause();
    if (storyModalVideo) {
      storyModalVideo.currentTime = 0;
      var mp = storyModalVideo.play();
      if (mp && typeof mp.catch === "function") mp.catch(function () {});
    }
    if (closeStoryBtn) closeStoryBtn.focus();
  }

  function closeStoryModal() {
    if (!storyModal) return;
    storyModal.classList.remove("is-open");
    storyModal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lenis && typeof lenis.start === "function") lenis.start();
    if (storyModalVideo) {
      storyModalVideo.pause();
    }
    if (storyStageVideo && !reducedMotion && isElementInView(storyStageVideo, 40)) {
      storyStageVideo.muted = true;
      var sp = storyStageVideo.play();
      if (sp && typeof sp.catch === "function") sp.catch(function () {});
    }
    if (lastStoryTrigger && typeof lastStoryTrigger.focus === "function") {
      lastStoryTrigger.focus();
    }
  }

  document.querySelectorAll("[data-open-story]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      openStoryModal(btn);
    });
  });

  if (closeStoryBtn) closeStoryBtn.addEventListener("click", closeStoryModal);
  if (storyModal) {
    storyModal.addEventListener("click", function (e) {
      if (e.target === storyModal) closeStoryModal();
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && storyModal && storyModal.classList.contains("is-open")) {
      closeStoryModal();
    }
  });

  var mobileBtn = document.getElementById("mobile-menu-btn");
  var mobileDrawer = document.getElementById("mobile-drawer");
  if (mobileBtn && mobileDrawer) {
    mobileBtn.addEventListener("click", function () {
      var open = mobileDrawer.classList.toggle("is-open");
      mobileBtn.setAttribute("aria-expanded", open ? "true" : "false");
      mobileBtn.textContent = open ? "Close" : "Menu";
    });
    mobileDrawer.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        mobileDrawer.classList.remove("is-open");
        mobileBtn.setAttribute("aria-expanded", "false");
        mobileBtn.textContent = "Menu";
      });
    });
  }

  var formPanel = document.getElementById("consultation-form-panel");
  var consultForm = document.getElementById("consultation-form");
  var consultStatus = document.getElementById("consultation-status");
  var nameInput = document.getElementById("contact-name");

  document.querySelectorAll("[data-open-consultation]").forEach(function (el) {
    el.addEventListener("click", function (e) {
      if (storyModal && storyModal.classList.contains("is-open")) {
        closeStoryModal();
      }
      if (formPanel) {
        formPanel.classList.add("is-open");
        syncValuationPreview();
      }
      var startSec = document.getElementById("start");
      if (startSec) {
        e.preventDefault();
        var navH = header ? header.offsetHeight : 68;
        smoothScrollToY(startSec.getBoundingClientRect().top + window.scrollY - navH - 12);
        setTimeout(function () {
          if (nameInput) nameInput.focus();
        }, 500);
      }
    });
  });

  if (consultForm) {
    consultForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (consultStatus) {
        consultStatus.textContent =
          "Thank you. A managing partner in Memphis will respond within one business day to confirm your 45-minute meeting.";
      }
      consultForm.reset();
      syncValuationPreview();
    });
  }

  /* ------------------------------------------------------------------------
     9B. QUIET WHITE PAPER CORNER SLIDE-IN (Scroll trigger + auto-tuck on forms)
     ------------------------------------------------------------------------ */
  var wpPopup = document.getElementById("wp-popup");
  var wpClose = document.getElementById("wp-close");
  var wpNoThanks = document.getElementById("wp-no-thanks");
  var wpReopen = document.getElementById("wp-reopen");
  var wpRevealForm = document.getElementById("wp-reveal-form");
  var wpCtaRow = document.getElementById("wp-cta-row");
  var wpForm = document.getElementById("wp-form");
  var wpEmail = document.getElementById("wp-email");
  var wpStatus = document.getElementById("wp-status");
  var wpStartSec = document.getElementById("start");
  var wpFooter = document.getElementById("site-footer");

  var wpDismissed = false;
  var wpManualOpen = false;
  try {
    wpDismissed = window.sessionStorage.getItem("kpp_wp_dismissed") === "1";
  } catch (_e) {}

  function isElementInView(el, pad) {
    if (!el) return false;
    var r = el.getBoundingClientRect();
    var vh = window.innerHeight || 900;
    return r.top < vh - (pad || 0) && r.bottom > (pad || 0);
  }

  function tickWhitePaperPopup() {
    if (!wpPopup) return;
    var maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    var depth = maxScroll > 0 ? window.scrollY / maxScroll : 0;
    var atBottomZone =
      depth >= 0.84 ||
      isElementInView(wpStartSec, 40) ||
      isElementInView(wpFooter, 40);
    var modalOpen = storyModal && storyModal.classList.contains("is-open");

    var showCard = !modalOpen && (wpManualOpen || (atBottomZone && !wpDismissed));
    var showPill = !modalOpen && !showCard && atBottomZone && wpDismissed;

    wpPopup.classList.toggle("is-visible", Boolean(showCard));
    wpPopup.setAttribute("aria-hidden", showCard ? "false" : "true");

    if (wpReopen) {
      wpReopen.classList.toggle("is-visible", Boolean(showPill));
      wpReopen.setAttribute("aria-hidden", showPill ? "false" : "true");
    }
  }

  function dismissWhitePaper() {
    wpDismissed = true;
    wpManualOpen = false;
    try {
      window.sessionStorage.setItem("kpp_wp_dismissed", "1");
    } catch (_e) {}
    tickWhitePaperPopup();
  }

  if (wpClose) {
    wpClose.addEventListener("click", dismissWhitePaper);
  }
  if (wpNoThanks) {
    wpNoThanks.addEventListener("click", dismissWhitePaper);
  }

  if (wpReopen) {
    wpReopen.addEventListener("click", function () {
      wpManualOpen = true;
      wpDismissed = false;
      tickWhitePaperPopup();
      if (wpRevealForm && wpCtaRow && !wpCtaRow.hidden) {
        wpRevealForm.focus();
      } else if (wpEmail && wpForm && !wpForm.hidden) {
        wpEmail.focus();
      }
    });
  }

  if (wpRevealForm && wpForm && wpCtaRow) {
    wpRevealForm.addEventListener("click", function () {
      wpManualOpen = true;
      wpCtaRow.hidden = true;
      wpForm.hidden = false;
      if (wpEmail) wpEmail.focus();
    });
  }

  if (wpForm && wpStatus) {
    wpForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var addr = wpEmail ? wpEmail.value.trim() : "";
      wpForm.hidden = true;
      wpStatus.hidden = false;
      wpStatus.textContent =
        "Sent to " +
        (addr || "your inbox") +
        ". Check your email for the 12-page partner guide (PDF).";
      try {
        window.sessionStorage.setItem("kpp_wp_dismissed", "1");
      } catch (_e) {}
    });
  }

  /* ------------------------------------------------------------------------
     10. UNIFIED ANIMATION LOOP
     ------------------------------------------------------------------------ */
  function loop(time) {
    if (lenis) lenis.raf(time);
    updateGroundAndChrome();
    tickKeystoneAssembly();
    tickServicesArch();
    tickValuationMotion();
    tickWhitePaperPopup();
    requestAnimationFrame(loop);
  }

  updateGroundAndChrome();
  tickServicesArch();
  tickValuationMotion();
  tickWhitePaperPopup();
  requestAnimationFrame(loop);
})();
