if (/[?&]still\b/.test(location.search)) {
  document.documentElement.classList.add("pi-still");
}

var isEmbedded = window.self !== window.top;
var hasPortraitScreen = window.screen.height > window.screen.width;
var usePortraitReader = document.body.classList.contains("pi-combined") && !isEmbedded && window.innerWidth <= 800 && window.innerHeight > window.innerWidth;
if (usePortraitReader) document.documentElement.classList.add("pi-portrait-reader");
if (isEmbedded && hasPortraitScreen) document.documentElement.classList.add("pi-portrait-embedded");
var orientationTimer = null;
window.addEventListener("resize", function () {
  window.clearTimeout(orientationTimer);
  orientationTimer = window.setTimeout(function () {
    var shouldUseReader = document.body.classList.contains("pi-combined") && !isEmbedded && window.innerWidth <= 800 && window.innerHeight > window.innerWidth;
    if (shouldUseReader !== usePortraitReader) location.reload();
  }, 250);
});

var initialDeepLink = location.hash.replace(/^#\/?/, "").split("/")[0];

function buildPortraitReader() {
  if (!usePortraitReader || !document.body.classList.contains("pi-combined")) return;
  var chapterSlides = document.querySelectorAll(".slides > section.pi-slide:not(.pi-intro)");
  chapterSlides.forEach(function (slide) {
    var title = slide.querySelector("h1, h2, h3");
    var extension = slide.getAttribute("data-ext") || "chapter";
    var chapter = slide.getAttribute("data-chapter") || "Pi extension";
    var sequence = slide.querySelector(".pi-eyebrow, [class*='kicker']");
    var paragraphs = Array.prototype.slice.call(slide.querySelectorAll("p, .pi-term, .pi-card"));
    var points = [];
    paragraphs.forEach(function (node) {
      if (node.closest(".mobile-reading, .pi-footer-tag")) return;
      var text = node.textContent.replace(/\s+/g, " ").trim();
      if (text && !points.includes(text) && text.length > 12) points.push(text.slice(0, 240));
    });
    points = points.slice(0, 4);
    var visualId = slide.id;
    var reader = document.createElement("article");
    reader.className = "mobile-reading";
    reader.innerHTML = '<header class="mobile-reading-head"><span>' +
      extension.replace(/-/g, " ") + '</span><span>' + chapter + '</span></header>' +
      '<p class="mobile-reading-kicker">' + (sequence ? sequence.textContent.replace(/\s+/g, " ").trim() : "Chapter slide") + '</p>' +
      '<h2>' + (title ? title.textContent.replace(/\s+/g, " ").trim() : visualId.replace(/-/g, " ")) + '</h2>' +
      '<div class="mobile-reading-rule"></div>' +
      '<div class="mobile-reading-points"></div>' +
      '<div class="mobile-reading-note"><strong>Full visual</strong><span>Rotate to landscape for the authored 1280 × 720 composition.</span></div>' +
      '<nav class="mobile-reading-actions" aria-label="Mobile deck navigation">' +
      '<button type="button" data-reader-prev>Previous</button><a href="#/ecosystem-map">Chapter map</a>' +
      '<button type="button" data-reader-next>Next</button></nav>';
    var list = reader.querySelector(".mobile-reading-points");
    points.forEach(function (text) {
      var p = document.createElement("p");
      p.textContent = text;
      list.appendChild(p);
    });
    Array.prototype.slice.call(slide.children).forEach(function (child) {
      child.setAttribute("aria-hidden", "true");
      child.inert = true;
    });
    slide.appendChild(reader);
  });
}

buildPortraitReader();

Reveal.initialize({ 
  width: usePortraitReader ? 720 : 1280,
  height: usePortraitReader ? 1560 : 720,
  margin: 0,
  minScale: 0.2,
  maxScale: 2,
  hash: true,
  controls: true,
  progress: true,
  slideNumber: "c / t",
  transition: "fade",
  transitionSpeed: "slow",
  backgroundTransition: "fade",
  center: false,
  fragments: true,
  keyboard: true,
  touch: true,
  mouseWheel: false,
  autoAnimateEasing: "cubic-bezier(.2,.8,.2,1)",
  autoAnimateDuration: 0.8,
  viewDistance: 3,
  mobileViewDistance: 2,
  view: "slide",
  scrollActivationWidth: 0,
});

(function () {
  var ACCENTS = {
    "context-usage": "#4D9ABF",
    "gauge": "#F1BE58",
    "faster": "#F09082",
    "context-prune": "#F09082",
    "cache-graph": "#F1BE58",
    "context-decisions": "#6a9fcc",
    "checklist": "#a3a473",
    "subagent-manager": "#4D9ABF",
    "background-monitor": "#a3a473",
    "gh-footer": "#a3a473",
    "pi": "#F1BE58",
  };
  var ORDER = [
    "context-usage",
    "gauge",
    "faster",
    "context-prune",
    "cache-graph",
    "context-decisions",
    "checklist",
    "subagent-manager",
    "background-monitor",
    "gh-footer",
  ];

  function updateHud(slide) {
    var hud = document.getElementById("pi-nav-hud");
    if (!hud || !slide) return;
    var ext = slide.getAttribute("data-ext") || "pi";
    var idx = ORDER.indexOf(ext);
    var accent = ACCENTS[ext] || "#F1BE58";
    hud.style.setProperty("--hud-accent", accent);
    var labelEl = hud.querySelector(".name");
    var numEl = hud.querySelector(".idx");
    if (slide.id === "pi-cover" || slide.id === "ecosystem-map") {
      hud.classList.add("is-hidden");
      hud.inert = true;
      hud.setAttribute("aria-hidden", "true");
      return;
    }
    hud.classList.remove("is-hidden");
    hud.inert = false;
    hud.setAttribute("aria-hidden", "false");
    if (idx >= 0) {
      if (numEl) numEl.textContent = String(idx + 1).padStart(2, "0") + "/" + ORDER.length;
      if (labelEl) labelEl.textContent = "pi-" + ext;
    } else {
      var act = slide.getAttribute("data-act-label") || "pi-extensions";
      if (numEl) numEl.textContent = "SUITE";
      if (labelEl) labelEl.textContent = act;
    }
  }

  Reveal.on("ready", function (e) {
  updateHud(e.currentSlide);
  // Reveal may replace a named initial hash before its layout pass completes.
  // Re-apply after layout settles on both wide and portrait viewports.
  function restoreInitialDeepLink() {
    var target = initialDeepLink && document.getElementById(decodeURIComponent(initialDeepLink));
    var current = Reveal.getCurrentSlide();
    if (target && target.closest(".slides") && current !== target) {
      var initialIndices = Reveal.getIndices(target);
      if (initialIndices) Reveal.slide(initialIndices.h, initialIndices.v || 0, 0);
    }
  }
  window.setTimeout(restoreInitialDeepLink, 80);
  window.setTimeout(restoreInitialDeepLink, 350);
});
  var overviewActive = false;
  function syncSlideAccessibility(current, previous) {
    var focusWasOnPrevious = Boolean(previous && previous.contains(document.activeElement));
    var slides = Array.prototype.slice.call(document.querySelectorAll(".reveal .slides > section.pi-slide"));
    slides.forEach(function (slide) {
      var active = overviewActive || slide === current;
      slide.inert = !active;
      slide.setAttribute("aria-hidden", active ? "false" : "true");
      if (slide === current) {
        slide.setAttribute("aria-current", "step");
        slide.tabIndex = -1;
      } else {
        slide.removeAttribute("aria-current");
      }
    });
    if (focusWasOnPrevious && current && !overviewActive) {
      window.requestAnimationFrame(function () { current.focus({ preventScroll: true }); });
    }
  }

  Reveal.on("slidechanged", function (e) {
    updateHud(e.currentSlide);
    syncSlideAccessibility(e.currentSlide, e.previousSlide);
  });
  Reveal.on("overviewshown", function () {
    overviewActive = true;
    syncSlideAccessibility(Reveal.getCurrentSlide());
  });
  Reveal.on("overviewhidden", function () {
    overviewActive = false;
    var current = Reveal.getCurrentSlide();
    syncSlideAccessibility(current);
    if (!current.contains(document.activeElement)) current.focus({ preventScroll: true });
  });

  if (isEmbedded && hasPortraitScreen && document.body.classList.contains("pi-combined")) {
    var frameAid = document.createElement("a");
    frameAid.className = "pi-frame-aid";
    frameAid.href = location.href.split("#")[0];
    frameAid.target = "_top";
    frameAid.textContent = "Open readable portrait deck ↗";
    frameAid.setAttribute("aria-label", "Open the full Pi deck in a readable portrait layout");
    document.body.appendChild(frameAid);
  }

  var cue = null;
  var cueTimer = null;
  function showChapterCue(previous, current) {
    if (!current || document.documentElement.classList.contains("pi-still") || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var oldExt = previous && previous.getAttribute("data-ext");
    var newExt = current.getAttribute("data-ext");
    var isAct = current.classList.contains("pi-act");
    var crossedChapter = oldExt !== newExt;
    if (!crossedChapter && !isAct) return;
    if (!cue) {
      cue = document.createElement("div");
      cue.className = "pi-chapter-transition";
      cue.setAttribute("aria-hidden", "true");
      document.body.appendChild(cue);
    }
    var actLabel = current.getAttribute("data-act-label");
    var extIndex = ORDER.indexOf(newExt);
    cue.textContent = isAct ? (actLabel || "NEXT ACT") : String(extIndex + 1).padStart(2, "0") + " / 10 · " + newExt;
    cue.classList.remove("is-visible");
    void cue.offsetWidth;
    cue.classList.add("is-visible");
    window.clearTimeout(cueTimer);
    cueTimer = window.setTimeout(function () { cue.classList.remove("is-visible"); }, 1050);
  }
  Reveal.on("slidechanged", function (e) { showChapterCue(e.previousSlide, e.currentSlide); });
  Reveal.on("ready", function (e) { syncSlideAccessibility(e.currentSlide); });

  if (document.body.classList.contains("pi-combined")) {
    document.addEventListener("keydown", function (e) {
      if ((e.key === "m" || e.key === "M") && !e.metaKey && !e.ctrlKey && !e.altKey) {
        var tag = (e.target && e.target.tagName) || "";
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (e.target && e.target.isContentEditable)) return;
        var mapSlide = document.getElementById("ecosystem-map");
        if (mapSlide && typeof Reveal.getIndices === "function") {
          e.preventDefault();
          var indices = Reveal.getIndices(mapSlide);
          if (indices) Reveal.slide(indices.h, indices.v || 0);
        }
      }
    });
    document.addEventListener("click", function (e) {
      var previous = e.target.closest && e.target.closest("[data-reader-prev]");
      var next = e.target.closest && e.target.closest("[data-reader-next]");
      if (previous) { e.preventDefault(); Reveal.prev(); }
      if (next) { e.preventDefault(); Reveal.next(); }
    });
  }
})();

window.PiDeck = {
  isStill: function () {
    return document.documentElement.classList.contains("pi-still");
  },
  onEnter: function (id, fn, leave) {
    var matches = function (el) { return Boolean(el && el.id === id); };
    Reveal.on("slidechanged", function (e) {
      if (matches(e.previousSlide) && typeof leave === "function") {
        leave(e.previousSlide);
      }
      if (matches(e.currentSlide) && typeof fn === "function") {
        fn(e.currentSlide);
      }
    });
    Reveal.on("ready", function (e) {
      if (matches(e.currentSlide) && typeof fn === "function") {
        fn(e.currentSlide);
      }
    });
  },
};

(function () {
  function replayCover(slide) {
    slide.classList.remove("is-replaying");
    if (PiDeck.isStill() || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    void slide.offsetWidth;
    slide.classList.add("is-replaying");
  }

  PiDeck.onEnter("pi-cover", replayCover, function (slide) {
    slide.classList.remove("is-replaying");
  });

  var command = document.getElementById("install-command");
  var replay = document.getElementById("replay-chapter");
  var copy = document.getElementById("copy-install");
  var status = document.getElementById("copy-status");
  var manualCopy = document.getElementById("manual-copy");
  var manualInput = document.getElementById("manual-copy-command");
  var picks = Array.prototype.slice.call(document.querySelectorAll(".pick-ext"));

  function selectExtension(button) {
    picks.forEach(function (item) {
      item.setAttribute("aria-pressed", item === button ? "true" : "false");
    });
    var name = button.dataset.extName;
    command.textContent = "pi install npm:pi-" + name;
    if (manualInput) manualInput.value = command.textContent;
    if (manualCopy) {
      manualCopy.classList.remove("is-visible");
      manualCopy.setAttribute("aria-hidden", "true");
    }
    replay.href = "#/" + button.dataset.slide;
    replay.setAttribute("aria-label", "Replay the " + name + " chapter");
    status.textContent = "";
  }

  picks.forEach(function (button) {
    button.addEventListener("click", function () { selectExtension(button); });
  });

  if (copy) {
    copy.addEventListener("click", async function () {
      var trigger = this;
      var priorFocus = document.activeElement;
      var text = command.textContent;
      var copied = false;
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        try {
          await navigator.clipboard.writeText(text);
          copied = true;
        } catch (_) { /* Try the legacy browser path only when it reports success. */ }
      }
      if (!copied && typeof document.execCommand === "function") {
        var area = document.createElement("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.inset = "-9999px auto auto -9999px";
        document.body.appendChild(area);
        area.select();
        try { copied = document.execCommand("copy") === true; }
        catch (_) { copied = false; }
        area.remove();
      }
      trigger.focus({ preventScroll: true });
      if (priorFocus && priorFocus !== trigger && priorFocus.isConnected) {
        trigger.focus({ preventScroll: true });
      }
      if (copied) {
        status.textContent = "Copied ✓";
        if (manualCopy) {
          manualCopy.classList.remove("is-visible");
          manualCopy.setAttribute("aria-hidden", "true");
        }
      } else {
        status.textContent = "Copy failed — use the command field below";
        if (manualInput) manualInput.value = text;
        if (manualCopy) {
          manualCopy.classList.add("is-visible");
          manualCopy.setAttribute("aria-hidden", "false");
        }
      }
    });
  }
})();

/* ===== context-usage ===== */
;(function(){
/* pi-context-usage presentation motion — replay-safe and still-mode complete. */
(function () {
  var timers = [];
  var raf = 0;
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function clearMotion() {
    timers.forEach(function (id) { clearTimeout(id); });
    timers = [];
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  function staticNumber(slide) {
    var el = slide.querySelector(".cu-count");
    if (el) el.textContent = "31.4k";
  }

  function animateNumber(slide) {
    var el = slide.querySelector(".cu-count");
    if (!el || PiDeck.isStill() || reduced) return staticNumber(slide);
    clearMotion();
    var start = performance.now();
    var duration = 1350;
    function step(now) {
      var t = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = (31.4 * eased).toFixed(1) + "k";
      if (t < 1) raf = requestAnimationFrame(step);
      else staticNumber(slide);
    }
    raf = requestAnimationFrame(step);
  }

  PiDeck.onEnter(
    "context-usage-2",
    animateNumber,
    function (slide) { clearMotion(); staticNumber(slide); }
  );

  var sampleKinds = [];
  [["s",1],["t",1],["m",13],["f",66],["b",7]].forEach(function (group) {
    for (var i = 0; i < group[1]; i++) sampleKinds.push(group[0]);
  });

  function buildBudget(slide) {
    var grid = slide.querySelector("#cu-budget-grid");
    if (!grid || grid.children.length) return;
    sampleKinds.forEach(function (kind) {
      var dot = document.createElement("i");
      dot.className = "cu-dot";
      dot.setAttribute("data-kind", kind);
      dot.setAttribute("aria-hidden", "true");
      grid.appendChild(dot);
    });
  }

  function showBudget(slide, all) {
    var dots = slide.querySelectorAll("#cu-budget-grid .cu-dot");
    dots.forEach(function (dot, index) { dot.classList.toggle("is-lit", all || index < 15); });
    var meter = slide.querySelector("#cu-budget-used");
    if (meter) meter.textContent = all ? "16% used · 8% buffer" : "0%";
  }

  function playBudget(slide) {
    clearMotion();
    buildBudget(slide);
    if (PiDeck.isStill() || reduced) {
      showBudget(slide, true);
      return;
    }
    var dots = slide.querySelectorAll("#cu-budget-grid .cu-dot");
    var meter = slide.querySelector("#cu-budget-used");
    dots.forEach(function (dot) { dot.classList.remove("is-lit"); });
    if (meter) meter.textContent = "0%";

    for (var i = 0; i < 15; i++) {
      (function (index) {
        timers.push(setTimeout(function () {
          dots[index].classList.add("is-lit");
          if (meter) meter.textContent = Math.round(((index + 1) / 88) * 100) + "% used";
        }, 250 + index * 42));
      })(i);
    }
    timers.push(setTimeout(function () {
      for (var j = 15; j < dots.length; j++) {
        dots[j].classList.add("is-lit");
      }
      if (meter) meter.textContent = "16% used · 8% buffer";
    }, 1180));
  }

  var detailStepData = [0, 1, 2, 3, 4, 5, 6, 7];

  function buildDetailStrip(slide) {
    var grid = slide.querySelector("#cu-detail-grid");
    if (!grid || grid.children.length) return;
    for (var i = 0; i < 44; i++) {
      var dot = document.createElement("i");
      dot.className = "cu-mini-dot";
      grid.appendChild(dot);
    }
  }

  function setDetailsFinal(slide) {
    slide.querySelectorAll(".cu-tree-row").forEach(function (row) {
      row.classList.add("is-visible");
      row.classList.remove("is-focus");
    });
    var last = slide.querySelector('.cu-tree-row[data-step="7"]');
    if (last) last.classList.add("is-focus");
  }

  function playDetails(slide) {
    clearMotion();
    buildDetailStrip(slide);
    if (PiDeck.isStill() || reduced) return setDetailsFinal(slide);
    var rows = slide.querySelectorAll(".cu-tree-row");
    rows.forEach(function (row) {
      row.classList.remove("is-visible", "is-focus");
    });
    detailStepData.forEach(function (stepIndex, order) {
      timers.push(setTimeout(function () {
        var current = slide.querySelector('.cu-tree-row[data-step="' + stepIndex + '"]');
        slide.querySelectorAll(".cu-tree-row.is-focus").forEach(function (row) { row.classList.remove("is-focus"); });
        if (current) current.classList.add("is-visible", "is-focus");
      }, 260 + order * 190));
    });
  }

  PiDeck.onEnter(
    "context-usage-3",
    playBudget,
    function (slide) { showBudget(slide, true); }
  );

  PiDeck.onEnter(
    "context-usage-5",
    playDetails,
    function (slide) { setDetailsFinal(slide); }
  );
})();
})();
/* ===== gauge ===== */
;(function(){
(function () {
  var heroTimers = [];
  var demoTimers = [];
  var reduced = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var still = function () { return window.PiDeck && PiDeck.isStill(); };

  function clearTimers(list) {
    list.splice(0).forEach(function (timer) { clearTimeout(timer); });
  }

  function setHero(final) {
    var ttft = document.getElementById("gauge-hero-ttft");
    var speed = document.getElementById("gauge-hero-speed");
    if (!ttft || !speed) return;
    if (final || reduced || still()) {
      ttft.textContent = "412ms";
      speed.textContent = "42.1";
      return;
    }
    ttft.textContent = "—";
    speed.textContent = "—";
    heroTimers.push(setTimeout(function () { ttft.textContent = "412ms"; }, 670));
    heroTimers.push(setTimeout(function () { speed.textContent = "42.1"; }, 1050));
  }

  function enterHero(slide) {
    clearTimers(heroTimers);
    setHero(false);
  }

  function finishDemo() {
    var terminal = document.getElementById("gauge-terminal-demo");
    var speed = document.getElementById("gauge-demo-speed");
    var ttft = document.getElementById("gauge-demo-ttft");
    var phase = document.getElementById("gauge-demo-phase");
    if (!terminal || !speed || !ttft || !phase) return;
    terminal.classList.add("is-running");
    speed.textContent = "42.1";
    ttft.textContent = "412";
    phase.textContent = "message_end · complete";
  }

  function runDemo() {
    clearTimers(demoTimers);
    var terminal = document.getElementById("gauge-terminal-demo");
    var speed = document.getElementById("gauge-demo-speed");
    var ttft = document.getElementById("gauge-demo-ttft");
    var phase = document.getElementById("gauge-demo-phase");
    if (!terminal || !speed || !ttft || !phase) return;
    if (still() || reduced) {
      finishDemo();
      return;
    }
    terminal.classList.remove("is-running");
    speed.textContent = "—";
    ttft.textContent = "—";
    phase.textContent = "waiting for first delta…";
    void terminal.offsetWidth;
    terminal.classList.add("is-running");
    demoTimers.push(setTimeout(function () {
      ttft.textContent = "412";
      speed.textContent = "…";
      phase.textContent = "first delta · streaming";
    }, 1240));
    demoTimers.push(setTimeout(function () {
      speed.textContent = "42.1";
      phase.textContent = "message_end · complete";
    }, 3500));
  }

  function leaveDemo() {
    clearTimers(demoTimers);
  }

  if (window.PiDeck) {
    PiDeck.onEnter("gauge-1", enterHero, function () { clearTimers(heroTimers); });
    PiDeck.onEnter("gauge-5", runDemo, leaveDemo);
  } else {
    window.addEventListener("load", function () { enterHero(); runDemo(); });
  }

  var replay = document.getElementById("gauge-demo-replay");
  if (replay) replay.addEventListener("click", runDemo);

  var graph = document.querySelector('[data-ext="gauge"] .gauge-graph-tabs');
  if (graph) {
    graph.addEventListener("click", function (event) {
      var tab = event.target.closest("button");
      if (!tab) return;
      graph.querySelectorAll("button").forEach(function (item) {
        item.classList.remove("active");
        item.setAttribute("aria-pressed", "false");
      });
      tab.classList.add("active");
      tab.setAttribute("aria-pressed", "true");
    });
  }
}());

})();
/* ===== faster ===== */
;(function(){
/* pi-faster chapter animation orchestration. */
function fasterTimers() {
  var timers = [];
  return {
    at: function (ms, fn) {
      timers.push(setTimeout(fn, ms));
    },
    clear: function () {
      timers.forEach(clearTimeout);
      timers = [];
    },
  };
}

function fasterFinalMode() {
  return PiDeck.isStill() || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/* Slide 4: the lane visualization is intentionally timing-neutral; priority is not framed as a guarantee. */
(function () {
  var sec = document.getElementById("faster-4");
  if (!sec) return;
  var cards = [].slice.call(sec.querySelectorAll(".faster-lane-card"));
  var T = fasterTimers();

  function still() {
    T.clear();
    cards.forEach(function (card) { card.classList.remove("is-running"); });
  }

  PiDeck.onEnter(
    "faster-4",
    function () {
      still();
      if (fasterFinalMode()) return;
      T.at(520, function () {
        cards.forEach(function (card) { card.classList.add("is-running"); });
      });
    },
    still
  );
})();

/* Slide 5: show a request being transformed once on every revisit. */
(function () {
  var sec = document.getElementById("faster-5");
  if (!sec) return;
  var flow = sec.querySelector(".faster-payload-flow");
  var apply = sec.querySelector(".faster-apply");
  var outgoing = sec.querySelector(".faster-payload-out");
  var T = fasterTimers();

  function reset() {
    T.clear();
    if (flow) flow.classList.remove("is-moving");
    if (apply) apply.classList.remove("is-pulsing");
    if (outgoing) outgoing.classList.remove("is-injected");
  }
  function finalState() {
    if (flow) flow.classList.add("is-moving");
    if (apply) apply.classList.add("is-pulsing");
    if (outgoing) outgoing.classList.add("is-injected");
  }

  PiDeck.onEnter(
    "faster-5",
    function () {
      reset();
      if (fasterFinalMode()) {
        finalState();
        return;
      }
      T.at(720, function () { if (flow) flow.classList.add("is-moving"); });
      T.at(1500, function () { if (apply) apply.classList.add("is-pulsing"); });
      T.at(1850, function () { if (outgoing) outgoing.classList.add("is-injected"); });
    },
    reset
  );
})();

/* Slide 6: a faithful /fast session, replayed on each entry and complete in still mode. */
(function () {
  var sec = document.getElementById("faster-6");
  if (!sec) return;
  var typeEls = [].slice.call(sec.querySelectorAll(".faster-type"));
  var outs = [].slice.call(sec.querySelectorAll(".faster-term-out"));
  var indicator = sec.querySelector(".faster-fast-indicator");
  var T = fasterTimers();

  function reset() {
    T.clear();
    typeEls.forEach(function (el) { el.textContent = ""; });
    outs.forEach(function (el) { el.classList.remove("is-shown"); });
    if (indicator) indicator.classList.remove("is-shown");
  }
  function finalState() {
    typeEls.forEach(function (el) { el.textContent = el.getAttribute("data-text") || ""; });
    outs.forEach(function (el) { el.classList.add("is-shown"); });
    if (indicator) indicator.classList.add("is-shown");
  }
  function type(el, start, text) {
    for (var i = 1; i <= text.length; i += 1) {
      (function (count, delay) {
        T.at(delay, function () { el.textContent = text.slice(0, count); });
      })(i, start + i * 38);
    }
    return start + text.length * 38;
  }

  PiDeck.onEnter(
    "faster-6",
    function () {
      reset();
      if (fasterFinalMode()) {
        finalState();
        return;
      }
      var end = type(typeEls[0], 350, typeEls[0].getAttribute("data-text") || "");
      T.at(end + 180, function () { outs[0].classList.add("is-shown"); });
      var secondStart = end + 720;
      end = type(typeEls[1], secondStart, typeEls[1].getAttribute("data-text") || "");
      T.at(end + 180, function () {
        outs[1].classList.add("is-shown");
        if (indicator) indicator.classList.add("is-shown");
      });
    },
    reset
  );
})();

/* Slide 7: error -> 10 minute cooldown -> normal retry, replay-safe. */
(function () {
  var sec = document.getElementById("faster-7");
  if (!sec) return;
  var steps = [].slice.call(sec.querySelectorAll(".faster-cooldown-step"));
  var lines = [].slice.call(sec.querySelectorAll(".faster-cooldown-line"));
  var T = fasterTimers();

  function reset() {
    T.clear();
    steps.forEach(function (el) { el.classList.remove("is-active"); });
    lines.forEach(function (el) { el.classList.remove("is-active"); });
  }
  function finalState() {
    steps.forEach(function (el) { el.classList.add("is-active"); });
    lines.forEach(function (el) { el.classList.add("is-active"); });
  }

  PiDeck.onEnter(
    "faster-7",
    function () {
      reset();
      if (fasterFinalMode()) {
        finalState();
        return;
      }
      T.at(450, function () { steps[0].classList.add("is-active"); });
      T.at(1050, function () { lines[0].classList.add("is-active"); });
      T.at(1650, function () { steps[1].classList.add("is-active"); });
      T.at(2250, function () { lines[1].classList.add("is-active"); });
      T.at(2850, function () { steps[2].classList.add("is-active"); });
    },
    reset
  );
})();

})();
/* ===== context-prune ===== */
;(function(){
// pi-context-prune presentation motion — reset on every visit.
var cpTimerHandles = [];

function cpClearTimers() {
  while (cpTimerHandles.length) clearTimeout(cpTimerHandles.pop());
}

function cpSetMechanismState(slide, state) {
  var stage = slide.querySelector("#cp-mech-stage");
  if (stage) stage.setAttribute("data-state", state);
}

function cpRunMechanism(slide) {
  cpClearTimers();
  cpSetMechanismState(slide, "raw");
  cpTimerHandles.push(setTimeout(function () {
    if (slide.classList.contains("present")) cpSetMechanismState(slide, "summarized");
  }, 850));
  cpTimerHandles.push(setTimeout(function () {
    if (slide.classList.contains("present")) cpSetMechanismState(slide, "ready");
  }, 2050));
}

PiDeck.onEnter(
  "context-prune-4",
  function (slide) {
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var replay = slide.querySelector("#cp-mech-replay");
    if (replay && replay.dataset.cpBound !== "true") {
      replay.dataset.cpBound = "true";
      replay.addEventListener("click", function () {
        if (PiDeck.isStill() || reduced) cpSetMechanismState(slide, "ready");
        else cpRunMechanism(slide);
      });
    }

    if (PiDeck.isStill() || reduced) {
      cpClearTimers();
      cpSetMechanismState(slide, "ready");
      return;
    }
    cpRunMechanism(slide);
  },
  function (slide) {
    cpClearTimers();
    cpSetMechanismState(slide, "ready");
  }
);

PiDeck.onEnter(
  "context-prune-5",
  function (slide) {
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var steps = slide.querySelectorAll(".cp-code-step-1, .cp-code-step-2, .cp-code-step-3, .cp-code-step-4");
    if (!PiDeck.isStill() && !reduced) return;
    steps.forEach(function (step) {
      step.style.opacity = "1";
      step.style.transform = "none";
    });
  },
  function (slide) {
    slide.querySelectorAll(".cp-code-step-1, .cp-code-step-2, .cp-code-step-3, .cp-code-step-4").forEach(function (step) {
      step.style.opacity = "";
      step.style.transform = "";
    });
  }
);

})();
/* ===== cache-graph ===== */
;(function(){
(function () {
  var motionless = function () {
    return PiDeck.isStill() || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  };

  /* Slide 5: replayable staged tour through the product's three graph views. */
  (function setupLensTour() {
    var root = document.getElementById("cache-graph-5");
    if (!root) return;

    var title = document.getElementById("cg-lens-title");
    var tabs = Array.prototype.slice.call(root.querySelectorAll("[data-cg-lens]"));
    var panels = Array.prototype.slice.call(root.querySelectorAll("[data-cg-panel]"));
    var replay = document.getElementById("cache-graph-replay");
    var labels = ["Per-turn (%)", "Cumulative (aggregate) %", "Cumulative (aggregate) total"];
    var timers = [];

    function clearTimers() {
      timers.forEach(clearTimeout);
      timers = [];
    }

    function showLens(index, animate) {
      tabs.forEach(function (tab, i) {
        var active = i === index;
        tab.classList.toggle("is-active", active);
        tab.setAttribute("aria-selected", active ? "true" : "false");
      });
      panels.forEach(function (panel, i) {
        panel.classList.toggle("is-active", i === index);
        panel.classList.remove("is-animating");
      });
      if (title) title.textContent = labels[index];
      if (animate && !motionless()) {
        var panel = panels[index];
        if (panel) {
          void panel.offsetWidth;
          panel.classList.add("is-animating");
        }
      }
    }

    function play() {
      clearTimers();
      if (motionless()) {
        showLens(2, false);
        return;
      }
      showLens(0, true);
      timers.push(setTimeout(function () { showLens(1, true); }, 1350));
      timers.push(setTimeout(function () { showLens(2, true); }, 2800));
    }

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        clearTimers();
        showLens(Number(tab.getAttribute("data-cg-lens")) || 0, true);
      });
    });
    if (replay) replay.addEventListener("click", play);

    PiDeck.onEnter("cache-graph-5", play, clearTimers);
  })();

  /* Slide 6: type the real commands, reveal stats, then reveal the export artifact. */
  (function setupCommandDemo() {
    var root = document.getElementById("cache-graph-6");
    if (!root) return;

    var first = root.querySelector(".cg-terminal-command .cg-typed");
    var second = root.querySelector(".cg-second-command .cg-typed");
    var stats = root.querySelector('[data-cg-reveal="stats"]');
    var exportCommand = root.querySelector('[data-cg-reveal="export"]');
    var file = root.querySelector('[data-cg-reveal="file"]');
    var timers = [];

    function clearTimers() {
      timers.forEach(clearTimeout);
      timers.forEach(clearInterval);
      timers = [];
    }

    function finish() {
      if (first) first.textContent = "/cache stats";
      if (second) second.textContent = "/cache export";
      [stats, exportCommand, file].forEach(function (el) { if (el) el.classList.remove("cg-is-hidden"); });
    }

    function type(el, delay) {
      if (!el) return;
      var target = el.getAttribute("data-cg-command") || "";
      var index = 0;
      el.textContent = "";
      var timer = setInterval(function () {
        index += 1;
        el.textContent = target.slice(0, index);
        if (index >= target.length) clearInterval(timer);
      }, 62);
      timers.push(timer);
      timers.push(setTimeout(function () { el.textContent = target; }, delay + target.length * 62));
    }

    function play() {
      clearTimers();
      if (motionless()) {
        finish();
        return;
      }
      if (first) first.textContent = "";
      if (second) second.textContent = "";
      [stats, exportCommand, file].forEach(function (el) { if (el) el.classList.add("cg-is-hidden"); });
      timers.push(setTimeout(function () { type(first, 0); }, 160));
      timers.push(setTimeout(function () { if (stats) stats.classList.remove("cg-is-hidden"); }, 1050));
      timers.push(setTimeout(function () { if (exportCommand) exportCommand.classList.remove("cg-is-hidden"); }, 1450));
      timers.push(setTimeout(function () { type(second, 0); }, 1640));
      timers.push(setTimeout(function () { if (file) file.classList.remove("cg-is-hidden"); }, 2550));
    }

    PiDeck.onEnter("cache-graph-6", play, clearTimers);
  })();
})();

})();
/* ===== context-decisions ===== */
;(function(){
var timers = [];

function clearCdTimers() {
  while (timers.length) window.clearTimeout(timers.pop());
}

function isCdStill() {
  return document.documentElement.classList.contains("pi-still");
}

function finishSkillRoute(slide) {
  slide.classList.add("cd-animate");
  var status = slide.querySelector(".cd-motion-status");
  if (status) status.textContent = "2 skills advertised";
}

function runSkillRoute(slide) {
  clearCdTimers();
  slide.classList.remove("cd-animate");
  var status = slide.querySelector(".cd-motion-status");
  if (status) status.textContent = isCdStill() ? "2 skills advertised" : "scanning";

  if (isCdStill()) {
    finishSkillRoute(slide);
    return;
  }

  window.requestAnimationFrame(function () {
    window.requestAnimationFrame(function () {
      slide.classList.add("cd-animate");
    });
  });
  timers.push(window.setTimeout(function () {
    if (status) status.textContent = "2 skills advertised";
  }, 2200));
}

function runTerminal(slide) {
  clearCdTimers();
  var lines = slide.querySelectorAll(".cd-term-line");
  var delays = [120, 520, 1030, 1430, 1890, 2280];
  lines.forEach(function (line) { line.classList.remove("is-visible"); });

  if (isCdStill()) {
    lines.forEach(function (line) { line.classList.add("is-visible"); });
    return;
  }

  lines.forEach(function (line, index) {
    timers.push(window.setTimeout(function () {
      line.classList.add("is-visible");
    }, delays[index] || 0));
  });
}

PiDeck.onEnter("context-decisions-4", function (slide) {
  runSkillRoute(slide);
  var replay = slide.querySelector(".cd-replay");
  if (replay && !replay.__cdBound) {
    replay.__cdBound = true;
    replay.addEventListener("click", function () { runSkillRoute(slide); });
  }
}, function (slide) {
  clearCdTimers();
  slide.classList.remove("cd-animate");
});

PiDeck.onEnter("context-decisions-6", runTerminal, clearCdTimers);

})();
/* ===== checklist ===== */
;(function(){
PiDeck.onEnter("checklist-5", function (el) {
  var demo = el.querySelector(".ck-dependency-demo");
  var prereq = el.querySelector(".ck-prereq");
  var dependent = el.querySelector(".ck-dependent");
  var phaseLabel = el.querySelector(".ck-phase-label");
  var timers = [];
  var still = document.documentElement.classList.contains("pi-still") || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function prereqDone() {
    demo.dataset.phase = "ready";
    phaseLabel.textContent = "ready";
    prereq.querySelector("i").className = "ck-g done";
    prereq.querySelector(".ck-pill").className = "ck-pill done";
    prereq.querySelector(".ck-pill").textContent = "DONE";
    dependent.classList.add("ck-ready");
    dependent.querySelector("i").className = "ck-g plan";
    dependent.querySelector(".ck-pill").className = "ck-pill redy";
    dependent.querySelector(".ck-pill").textContent = "REDY";
  }

  function dependentStarted() {
    demo.dataset.phase = "ongoing";
    phaseLabel.textContent = "ongoing";
    dependent.classList.remove("ck-ready");
    dependent.classList.add("ck-started");
    dependent.querySelector("i").className = "ck-g prog";
    dependent.querySelector(".ck-pill").className = "ck-pill prog";
    dependent.querySelector(".ck-pill").textContent = "PROG";
  }

  function show(selector) {
    el.querySelector(selector).classList.add("is-on");
  }

  function finalState() {
    show(".ck-complete-call");
    show(".ck-complete-ok");
    show(".ck-ready-call");
    show(".ck-ready-ok");
    prereqDone();
    dependentStarted();
  }

  // End states remain legible in still screenshots and for reduced motion.
  if (still) {
    finalState();
  } else {
    timers.push(setTimeout(function () { show(".ck-complete-call"); }, 1500));
    timers.push(setTimeout(function () { prereqDone(); show(".ck-complete-ok"); }, 2200));
    timers.push(setTimeout(function () { show(".ck-ready-call"); }, 3200));
    timers.push(setTimeout(function () { dependentStarted(); show(".ck-ready-ok"); }, 3900));
  }
  demo._ckTimers = timers;
}, function (el) {
  var demo = el.querySelector(".ck-dependency-demo");
  var prereq = el.querySelector(".ck-prereq");
  var dependent = el.querySelector(".ck-dependent");
  (demo._ckTimers || []).forEach(clearTimeout);
  el.querySelectorAll(".is-on").forEach(function (node) { node.classList.remove("is-on"); });
  demo.dataset.phase = "blocked";
  el.querySelector(".ck-phase-label").textContent = "blocked";
  prereq.querySelector("i").className = "ck-g prog";
  prereq.querySelector(".ck-pill").className = "ck-pill prog";
  prereq.querySelector(".ck-pill").textContent = "PROG";
  dependent.classList.remove("ck-ready", "ck-started");
  dependent.querySelector("i").className = "ck-g blck";
  dependent.querySelector(".ck-pill").className = "ck-pill blck";
  dependent.querySelector(".ck-pill").textContent = "BLCK";
});

})();
/* ===== subagent-manager ===== */
;(function(){
(function () {
  function reducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function finalFrame() {
    return PiDeck.isStill() || reducedMotion();
  }

  function timerSet() {
    var ids = [];
    return {
      later: function (fn, ms) { ids.push(setTimeout(fn, ms)); },
      clear: function () { ids.forEach(clearTimeout); ids = []; }
    };
  }

  var demo = document.querySelector("[id='subagent-manager-4']");
  if (demo) {
    var clock = timerSet();
    var tree = demo.querySelector(".sm-live-tree");
    var agents = Array.prototype.slice.call(demo.querySelectorAll(".sm-graph-agent"));
    var steerFlight = demo.querySelector(".sm-steer-flight");
    var queued = Array.prototype.slice.call(demo.querySelectorAll(".sm-queued"));
    var steerText = demo.querySelector(".sm-steer-input b");
    var replay = demo.querySelector("#sm-replay-4");

    function revealAllDemo() {
      tree.classList.add("is-running");
      agents.forEach(function (node) { node.classList.add("is-visible"); });
      agents[0].classList.add("is-steered");
      steerFlight.classList.add("is-visible");
      steerText.classList.add("is-visible");
      queued.forEach(function (row) { row.classList.add("is-visible"); });
    }

    function resetDemo() {
      clock.clear();
      tree.classList.remove("is-running");
      agents.forEach(function (node) { node.classList.remove("is-visible", "is-steered"); });
      steerFlight.classList.remove("is-visible");
      steerText.classList.remove("is-visible");
      queued.forEach(function (row) { row.classList.remove("is-visible"); });
    }

    function runDemo() {
      resetDemo();
      if (finalFrame()) { revealAllDemo(); return; }
      clock.later(function () { tree.classList.add("is-running"); agents[0].classList.add("is-visible"); }, 180);
      clock.later(function () { agents[1].classList.add("is-visible"); }, 430);
      clock.later(function () { agents[2].classList.add("is-visible"); }, 680);
      clock.later(function () { steerFlight.classList.add("is-visible"); steerText.classList.add("is-visible"); }, 1150);
      clock.later(function () { agents[0].classList.add("is-steered"); queued[0].classList.add("is-visible"); }, 1560);
      clock.later(function () { queued[1].classList.add("is-visible"); }, 2050);
    }

    replay.addEventListener("click", runDemo);
    PiDeck.onEnter("subagent-manager-4", runDemo, function () { clock.clear(); });
  }

  var usage = document.querySelector("[id='subagent-manager-6']");
  if (usage) {
    var typeClock = timerSet();
    var prompt = usage.querySelector("#sm-typed-prompt");
    var target = prompt.querySelector("[data-sm-typed]");
    var text = prompt.getAttribute("data-sm-text");
    var result = usage.querySelector(".sm-command-result");

    function finishType() {
      target.textContent = text;
      result.classList.add("is-visible");
    }

    function resetType() {
      typeClock.clear();
      target.textContent = "";
      result.classList.remove("is-visible");
    }

    function typePrompt() {
      resetType();
      if (finalFrame()) { finishType(); return; }
      var index = 0;
      function tick() {
        index += 1;
        target.textContent = text.slice(0, index);
        if (index < text.length) typeClock.later(tick, 17);
        else typeClock.later(function () { result.classList.add("is-visible"); }, 180);
      }
      typeClock.later(tick, 180);
    }

    PiDeck.onEnter("subagent-manager-6", typePrompt, function () { typeClock.clear(); });
  }
})();

})();
/* ===== background-monitor ===== */
;(function(){
(function () {
  var ROUTINE = [
    { src: "build", text: "compiling src/broker.ts (142 ms)" },
    { src: "build", text: "compiling src/journal.ts (98 ms)" },
    { src: "build", text: "checking TypeScript types" },
    { src: "build", text: "emitting dist/index.js & dist/index.d.ts" },
    { src: "build", text: "generated declaration map" }
  ];
  var MATCH = {
    src: "build",
    text: "error: database connection failed during startup",
    hit: true
  };
  var BASE_TRACE = "M0 31H860";
  var HIT_TRACE = "M0 31H326L342 31L356 7L370 49L386 18L402 31H650L664 31L678 4L694 50L710 31H860";

  PiDeck.onEnter(
    "background-monitor-4",
    function (slide) {
      var state = (slide._backgroundMonitorDemo = {
        timers: [],
        cursor: 0,
        seq: 104,
        fired: false
      });
      var lines = slide.querySelector("#bm-live-lines");
      var count = slide.querySelector("#bm-line-count");
      var seq = slide.querySelector("#bm-seq");
      var alertCount = slide.querySelector("#bm-alert-count");
      var card = slide.querySelector("#bm-delivery-card");
      var badge = slide.querySelector("#bm-delivery-badge");
      var copy = slide.querySelector("#bm-delivery-copy");
      var json = slide.querySelector("#bm-delivery-json");
      var trace = slide.querySelector("#bm-cadence-trace");
      var cadence = slide.querySelector("#bm-cadence-label");
      var watchState = slide.querySelector("#bm-watch-state");
      var replay = slide.querySelector("#bm-demo-replay");
      if (!lines || !trace) return;

      function clearTimers() {
        state.timers.forEach(clearTimeout);
        state.timers = [];
      }

      function updateCount() {
        if (count) count.textContent = state.cursor + " scanned";
        if (seq) seq.textContent = "seq #" + state.seq;
      }

      function append(entry) {
        state.cursor += 1;
        state.seq += 1;
        var row = document.createElement("div");
        row.className = "bm-live-line" + (entry.hit ? " is-match" : "");
        var source = document.createElement("b");
        source.textContent = "[" + entry.src + "]";
        var text = document.createElement("span");
        text.textContent = entry.text;
        var marker = document.createElement("em");
        marker.textContent = entry.hit ? "MATCH" : "quiet";
        row.append(source, text, marker);
        lines.appendChild(row);
        while (lines.children.length > 6) lines.removeChild(lines.firstElementChild);
        updateCount();
      }

      function fire() {
        if (state.fired) return;
        state.fired = true;
        append(MATCH);
        if (alertCount) alertCount.textContent = "1";
        if (card) card.classList.add("is-fired");
        if (badge) {
          badge.className = "pi-badge olive";
          badge.textContent = "WAKE FIRED";
        }
        if (copy) copy.textContent = "one best-effort alert · metadata only";
        if (json) {
          json.textContent = JSON.stringify({ kind: "regex", delivery: "wake", seq: state.seq, label: "build-failure" });
        }
        if (trace) trace.setAttribute("d", HIT_TRACE);
        if (cadence) cadence.textContent = "matched line → one alert";
        if (watchState) {
          watchState.textContent = "fired";
          watchState.style.color = "var(--red)";
        }
      }

      function reset() {
        clearTimers();
        state.cursor = 0;
        state.seq = 104;
        state.fired = false;
        lines.innerHTML = "";
        if (alertCount) alertCount.textContent = "0";
        if (card) card.classList.remove("is-fired");
        if (badge) {
          badge.className = "pi-badge dim";
          badge.textContent = "WAITING";
        }
        if (copy) copy.textContent = "unmatched lines remain silent";
        if (json) json.textContent = "{\"delivery\":\"wake\",\"status\":\"listening\"}";
        if (trace) trace.setAttribute("d", BASE_TRACE);
        if (cadence) cadence.textContent = "routine output → no delivery";
        if (watchState) {
          watchState.textContent = "armed";
          watchState.style.color = "";
        }
        updateCount();
      }

      function play() {
        reset();
        append(ROUTINE[0]);
        for (var i = 1; i < ROUTINE.length; i += 1) {
          (function (entry, delay) {
            state.timers.push(setTimeout(function () {
              if (!slide.classList.contains("present")) return;
              append(entry);
            }, delay));
          })(ROUTINE[i], i * 520);
        }
        state.timers.push(setTimeout(function () {
          if (slide.classList.contains("present")) fire();
        }, ROUTINE.length * 520 + 300));
      }

      function finalFrame() {
        reset();
        ROUTINE.forEach(append);
        fire();
      }

      if (replay) {
        replay.onclick = function () {
          if (PiDeck.isStill() || matchMedia("(prefers-reduced-motion: reduce)").matches) finalFrame();
          else play();
        };
      }

      if (PiDeck.isStill() || matchMedia("(prefers-reduced-motion: reduce)").matches) finalFrame();
      else play();
    },
    function (slide) {
      var state = slide._backgroundMonitorDemo;
      if (!state) return;
      state.timers.forEach(clearTimeout);
      var replay = slide.querySelector("#bm-demo-replay");
      if (replay) replay.onclick = null;
      slide._backgroundMonitorDemo = null;
    }
  );
})();

})();
/* ===== gh-footer ===== */
;(function(){
var GH_FOOTER_STATES = [
  { caption: "queued checks: 4 running", passed: 0, running: 4, failed: 0 },
  { caption: "mixed checks: 3 passed · 1 running", passed: 3, running: 1, failed: 0 },
  { caption: "failure signal: 2 passed · 1 running · 1 failed", passed: 2, running: 1, failed: 1 },
  { caption: "all checks green: 4 passed", passed: 4, running: 0, failed: 0 }
];
var ghFooterTimer = null;
var ghFooterStateIndex = 0;

function ghFooterCheckPart(kind, count) {
  if (!count) return "";
  var color = kind === "passed" ? "ghf-ok" : kind === "running" ? "ghf-running" : "ghf-fail";
  var glyph = kind === "passed" ? "gh-footer-check-glyph" : kind === "running" ? "gh-footer-clock-glyph" : "gh-footer-fail-glyph";
  return '<span class="ghf-live-check ' + color + ' is-entering"><svg><use href="#' + glyph + '"/></svg><b>' + count + "</b></span>";
}

function ghFooterRenderState(section, index, animate) {
  var state = GH_FOOTER_STATES[index];
  ghFooterStateIndex = index;
  var live = section.querySelector("[data-ghf-live]");
  var caption = section.querySelector("[data-ghf-caption]");
  if (!live || !caption) return;
  var parts = ghFooterCheckPart("passed", state.passed) + ghFooterCheckPart("running", state.running) + ghFooterCheckPart("failed", state.failed);
  live.innerHTML = '<svg aria-hidden="true"><use href="#gh-footer-pr-glyph"/></svg><span class="ghf-pr-number">#41208</span>' + (parts ? '<span class="ghf-divider">·</span>' + parts : "");
  if (!animate) live.querySelectorAll(".is-entering").forEach(function (el) { el.classList.remove("is-entering"); });
  caption.textContent = state.caption;

  ["passed", "running", "failed"].forEach(function (key) {
    var value = section.querySelector('[data-ghf-value="' + key + '"]');
    if (!value) return;
    value.textContent = String(state[key]);
    value.classList.toggle("is-zero", state[key] === 0);
  });
  section.querySelectorAll("[data-ghf-state]").forEach(function (button) {
    button.classList.toggle("is-active", Number(button.getAttribute("data-ghf-state")) === index);
  });
}

function ghFooterStopStates() {
  if (ghFooterTimer !== null) window.clearTimeout(ghFooterTimer);
  ghFooterTimer = null;
}

function ghFooterStartStates(section) {
  ghFooterStopStates();
  var still = document.documentElement.classList.contains("pi-still");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var bind = function () {
    if (section.getAttribute("data-ghf-bound")) return;
    section.setAttribute("data-ghf-bound", "true");
    section.querySelectorAll("[data-ghf-state]").forEach(function (button) {
      button.addEventListener("click", function () {
        ghFooterStopStates();
        ghFooterRenderState(section, Number(button.getAttribute("data-ghf-state")), true);
      });
    });
    var replay = section.querySelector("[data-ghf-replay]");
    if (replay) replay.addEventListener("click", function () { ghFooterPlay(section, 0); });
  };
  bind();
  if (still || reduced) {
    ghFooterRenderState(section, reduced ? 3 : 1, false);
    return;
  }
  ghFooterPlay(section, 0);
}

function ghFooterPlay(section, index) {
  ghFooterStopStates();
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    ghFooterRenderState(section, 3, false);
    return;
  }
  ghFooterRenderState(section, index, true);
  var advance = function () {
    ghFooterStateIndex = (ghFooterStateIndex + 1) % GH_FOOTER_STATES.length;
    ghFooterRenderState(section, ghFooterStateIndex, true);
    ghFooterTimer = window.setTimeout(advance, 1850);
  };
  ghFooterTimer = window.setTimeout(advance, 1850);
}

if (window.PiDeck && typeof window.PiDeck.onEnter === "function") {
  window.PiDeck.onEnter("gh-footer-4", ghFooterStartStates, ghFooterStopStates);
}

var ghFooterTypeFrame = null;
function ghFooterStopTyping() {
  if (ghFooterTypeFrame !== null) cancelAnimationFrame(ghFooterTypeFrame);
  ghFooterTypeFrame = null;
}

function ghFooterStartTyping(section) {
  ghFooterStopTyping();
  var target = section.querySelector("[data-ghf-type]");
  if (!target) return;
  var full = target.getAttribute("data-ghf-type") || "";
  if (document.documentElement.classList.contains("pi-still") || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    target.textContent = full;
    return;
  }
  target.textContent = "";
  var started = performance.now();
  var tick = function (now) {
    var count = Math.min(full.length, Math.floor((now - started) / 85));
    target.textContent = full.slice(0, count) + (count < full.length && Math.floor((now - started) / 350) % 2 ? "_" : "");
    if (count < full.length) ghFooterTypeFrame = requestAnimationFrame(tick);
    else { target.textContent = full; ghFooterTypeFrame = null; }
  };
  ghFooterTypeFrame = requestAnimationFrame(tick);
}

if (window.PiDeck && typeof window.PiDeck.onEnter === "function") {
  window.PiDeck.onEnter("gh-footer-5", ghFooterStartTyping, ghFooterStopTyping);
}

})();