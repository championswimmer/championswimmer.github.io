if (/[?&]still\b/.test(location.search)) {
  document.documentElement.classList.add("pi-still");
}

Reveal.initialize({
  width: 1280,
  height: 720,
  margin: 0,
  minScale: 0.2,
  maxScale: 2,
  hash: true,
  controls: true,
  progress: true,
  slideNumber: "c / t",
  transition: "fade",
  transitionSpeed: "fast",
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
      return;
    }
    hud.classList.remove("is-hidden");
    if (idx >= 0) {
      if (numEl) numEl.textContent = String(idx + 1).padStart(2, "0") + "/" + ORDER.length;
      if (labelEl) labelEl.textContent = "pi-" + ext;
    } else {
      var act = slide.getAttribute("data-act-label") || "pi-extensions";
      if (numEl) numEl.textContent = "SUITE";
      if (labelEl) labelEl.textContent = act;
    }
  }

  Reveal.on("ready", function (e) { updateHud(e.currentSlide); });
  Reveal.on("slidechanged", function (e) { updateHud(e.currentSlide); });

  if (document.body.classList.contains("pi-combined")) {
    document.addEventListener("keydown", function (e) {
      if ((e.key === "m" || e.key === "M") && !e.metaKey && !e.ctrlKey && !e.altKey) {
        var tag = (e.target && e.target.tagName) || "";
        if (tag === "INPUT" || tag === "TEXTAREA") return;
        var mapSlide = document.getElementById("ecosystem-map");
        if (mapSlide && typeof Reveal.getIndices === "function") {
          var indices = Reveal.getIndices(mapSlide);
          if (indices) Reveal.slide(indices.h, indices.v || 0);
        }
      }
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
  var copyBtn = document.getElementById("pi-copy-all-btn");
  var statusEl = document.getElementById("pi-copy-status");
  if (!copyBtn) return;

  var PKGS = [
    "pi-context-usage",
    "pi-gauge",
    "pi-faster",
    "pi-context-prune",
    "pi-cache-graph",
    "pi-context-decisions",
    "pi-checklist",
    "pi-subagent-manager",
    "pi-background-monitor",
    "pi-gh-footer",
  ];
  var cmd = PKGS.map(function (p) { return "pi install npm:" + p; }).join(" && ");

  copyBtn.addEventListener("click", function () {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(cmd).then(function () {
        if (statusEl) statusEl.textContent = "Copied 10 install commands!";
        setTimeout(function () {
          if (statusEl) statusEl.textContent = "Ready to paste in your shell";
        }, 2200);
      }).catch(function () {
        if (statusEl) statusEl.textContent = "Select lines above to copy";
      });
    } else if (statusEl) {
      statusEl.textContent = "Select lines above to copy";
    }
  });
})();

/* ===== context-usage ===== */
;(function(){
/* ==========================================================================
   pi-context-usage — scoped interactive slide animations
   Uses PiDeck.onEnter() & PiDeck.isStill(), cleans up all timers on leave.
   ========================================================================== */

var HERO_MIX = [
  { cls: "s", count: 1 },
  { cls: "t", count: 1 },
  { cls: "m", count: 13 },
  { cls: "f", count: 68 },
  { cls: "b", count: 5 }
];

function buildGrid11(el, mix, pulseLastM) {
  if (!el) return;
  el.textContent = "";
  var mRemaining = 0;
  mix.forEach(function (item) {
    if (item.cls === "m") mRemaining = item.count;
  });
  var mSeen = 0;
  mix.forEach(function (item) {
    for (var j = 0; j < item.count; j++) {
      var cell = document.createElement("i");
      cell.className = "cu-cell " + item.cls;
      if (pulseLastM && item.cls === "m") {
        mSeen++;
        if (mSeen >= mRemaining - 2) cell.classList.add("is-pulse");
      }
      el.appendChild(cell);
    }
  });
}

buildGrid11(document.getElementById("cu-hero-grid"), HERO_MIX, true);
buildGrid11(document.getElementById("cu-usage-grid"), HERO_MIX, false);

/* ---------- Slide 2: Problem — blind fill + unknown counter ---------- */
(function initProblemSlide() {
  var gridEl = document.getElementById("cu-blind-grid");
  var tokEl = document.getElementById("cu-blind-tok");
  var pctEl = document.getElementById("cu-blind-pct");
  var cells = [];
  if (gridEl) {
    for (var i = 0; i < 80; i++) {
      var c = document.createElement("i");
      c.className = "cu-bcell";
      gridEl.appendChild(c);
      cells.push(c);
    }
  }

  var timer = null;
  var step = 0;

  function renderBlind(filledCount) {
    for (var i = 0; i < cells.length; i++) {
      cells[i].classList.toggle("filled", i < filledCount && i < 64);
      cells[i].classList.toggle("hot", i < filledCount && i >= 64);
    }
  }

  function stop() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  function start() {
    stop();
    if (PiDeck.isStill()) {
      renderBlind(74);
      if (tokEl) tokEl.textContent = "??.?k";
      if (pctEl) pctEl.textContent = "92%!";
      return;
    }
    step = 42;
    renderBlind(step);
    timer = setInterval(function () {
      step = step >= 76 ? 48 : step + 4;
      renderBlind(step);
      if (tokEl) {
        var r = Math.random();
        tokEl.textContent = r < 0.45 ? "??.?k" : (140 + Math.floor(Math.random() * 48)) + "." + Math.floor(Math.random() * 9) + "k";
      }
      if (pctEl) {
        pctEl.textContent = step >= 68 ? Math.round((step / 80) * 100) + "%!" : "??%";
      }
    }, 240);
  }

  PiDeck.onEnter("context-usage-problem", start, stop);
})();

/* ---------- Slide 3: Interactive 10x10 Turn-by-Turn Simulation ---------- */
(function initHowSimulation() {
  var TOTAL_WINDOW = 200000;
  var SYS_TOK = 6000;   // 3 cells (3%)
  var TOOL_TOK = 2000;  // 1 cell  (1%)
  var BUF_TOK = 16000;  // 8 cells (8%)
  var TURNS = [
    { label: "Prompt + active tools pinned", addMsg: 0 },
    { label: "U: Inspect repo & /context", addMsg: 8000 },
    { label: "A: Read src/ & summarize", addMsg: 14000 },
    { label: "U+A: Draft details overlay", addMsg: 12000 },
    { label: "U+A: Parse <skills> & tests", addMsg: 14000 },
    { label: "U+A: Large bash & diff output", addMsg: 24000 },
    { label: "U+A: Trace cache breakdown", addMsg: 26000 },
    { label: "U+A: Multi-file edit + lint", addMsg: 30000 },
    { label: "U+A: Near compaction threshold", addMsg: 32000 }
  ];

  var gridEl = document.getElementById("cu-sim-grid");
  var statusEl = document.getElementById("cu-sim-status");
  var noteEl = document.getElementById("cu-sim-turn-note");
  var logEl = document.getElementById("cu-sim-log");
  var addBtn = document.getElementById("cu-sim-add");
  var resetBtn = document.getElementById("cu-sim-reset");

  var barS = document.getElementById("cu-bar-s");
  var barT = document.getElementById("cu-bar-t");
  var barM = document.getElementById("cu-bar-m");
  var barF = document.getElementById("cu-bar-f");
  var barB = document.getElementById("cu-bar-b");

  var valEls = {
    s: document.getElementById("cu-val-s"),
    t: document.getElementById("cu-val-t"),
    m: document.getElementById("cu-val-m"),
    f: document.getElementById("cu-val-f"),
    b: document.getElementById("cu-val-b")
  };
  var pctEls = {
    s: document.getElementById("cu-pct-s"),
    t: document.getElementById("cu-pct-t"),
    m: document.getElementById("cu-pct-m"),
    f: document.getElementById("cu-pct-f"),
    b: document.getElementById("cu-pct-b")
  };

  var cells = [];
  if (gridEl) {
    for (var i = 0; i < 100; i++) {
      var c = document.createElement("i");
      c.className = "cu-cell f";
      gridEl.appendChild(c);
      cells.push(c);
    }
  }

  var currentTurn = 0;
  var prevTypes = [];
  var autoTimer = null;

  function fmtK(tok) {
    return (tok / 1000).toFixed(1) + "k";
  }

  function renderTurn(turnIdx, animateDelta) {
    currentTurn = Math.max(0, Math.min(TURNS.length - 1, turnIdx));
    var msgTok = 0;
    for (var t = 0; t <= currentTurn; t++) {
      msgTok += TURNS[t].addMsg;
    }
    var usedTok = SYS_TOK + TOOL_TOK + msgTok;
    var maxUsable = TOTAL_WINDOW - BUF_TOK;
    if (usedTok > maxUsable) {
      usedTok = maxUsable;
      msgTok = usedTok - SYS_TOK - TOOL_TOK;
    }
    var freeTok = Math.max(0, TOTAL_WINDOW - usedTok - BUF_TOK);

    var sCells = Math.max(1, Math.round((SYS_TOK / TOTAL_WINDOW) * 100));
    var tCells = Math.max(1, Math.round((TOOL_TOK / TOTAL_WINDOW) * 100));
    var bCells = Math.max(1, Math.round((BUF_TOK / TOTAL_WINDOW) * 100));
    var mCells = Math.round((msgTok / TOTAL_WINDOW) * 100);
    if (msgTok > 0 && mCells === 0) mCells = 1;
    var fCells = Math.max(0, 100 - sCells - tCells - mCells - bCells);
    if (sCells + tCells + mCells + bCells > 100) {
      mCells = 100 - sCells - tCells - bCells;
      fCells = 0;
    }

    var nextTypes = [];
    for (var i = 0; i < sCells; i++) nextTypes.push("s");
    for (var i2 = 0; i2 < tCells; i2++) nextTypes.push("t");
    for (var i3 = 0; i3 < mCells; i3++) nextTypes.push("m");
    for (var i4 = 0; i4 < fCells; i4++) nextTypes.push("f");
    for (var i5 = 0; i5 < bCells; i5++) nextTypes.push("b");

    for (var idx = 0; idx < 100; idx++) {
      var type = nextTypes[idx] || "f";
      var cell = cells[idx];
      if (!cell) continue;
      var changed = prevTypes[idx] !== type;
      cell.className = "cu-cell " + type + (animateDelta && changed ? " pop" : "");
    }
    prevTypes = nextTypes;

    var pctUsed = Math.round((usedTok / TOTAL_WINDOW) * 100);
    if (statusEl) {
      statusEl.textContent = "T" + currentTurn + " · " + fmtK(usedTok) + " / 200k (" + pctUsed + "%)";
    }
    if (noteEl) {
      noteEl.textContent = fCells <= 6
        ? "Buffer boundary — compaction next!"
        : "Prompt + tools pinned · messages grow";
    }

    if (barS) barS.style.width = sCells + "%";
    if (barT) barT.style.width = tCells + "%";
    if (barM) barM.style.width = mCells + "%";
    if (barF) barF.style.width = fCells + "%";
    if (barB) barB.style.width = bCells + "%";

    if (valEls.s) valEls.s.textContent = fmtK(SYS_TOK);
    if (valEls.t) valEls.t.textContent = fmtK(TOOL_TOK);
    if (valEls.m) valEls.m.textContent = fmtK(msgTok);
    if (valEls.f) valEls.f.textContent = fmtK(freeTok);
    if (valEls.b) valEls.b.textContent = fmtK(BUF_TOK);

    if (pctEls.s) pctEls.s.textContent = sCells + "%";
    if (pctEls.t) pctEls.t.textContent = tCells + "%";
    if (pctEls.m) pctEls.m.textContent = mCells + "%";
    if (pctEls.f) pctEls.f.textContent = fCells + "%";
    if (pctEls.b) pctEls.b.textContent = bCells + "%";

    if (logEl) {
      logEl.textContent = "";
      var startIdx = Math.max(0, currentTurn - 3);
      for (var k = startIdx; k <= currentTurn; k++) {
        var row = document.createElement("div");
        row.className = "cu-log-item" + (k === currentTurn ? " is-new" : "");
        var left = document.createElement("span");
        left.textContent = "T" + k + ": " + TURNS[k].label;
        var right = document.createElement("b");
        right.textContent = k === 0 ? "+8.0k base" : "+" + fmtK(TURNS[k].addMsg);
        row.appendChild(left);
        row.appendChild(right);
        logEl.appendChild(row);
      }
    }

    if (addBtn) {
      addBtn.disabled = currentTurn >= TURNS.length - 1;
      addBtn.textContent = currentTurn >= TURNS.length - 1 ? "Window Full" : "+ Add Turn";
    }
  }

  function stop() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
  }

  function start() {
    stop();
    prevTypes = [];
    if (PiDeck.isStill()) {
      renderTurn(4, false);
      return;
    }
    renderTurn(0, true);
    autoTimer = setInterval(function () {
      if (currentTurn >= 4) {
        stop();
        return;
      }
      renderTurn(currentTurn + 1, true);
    }, 520);
  }

  if (addBtn) {
    addBtn.addEventListener("click", function () {
      stop();
      if (currentTurn < TURNS.length - 1) {
        renderTurn(currentTurn + 1, true);
      }
    });
  }
  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      stop();
      prevTypes = [];
      renderTurn(0, true);
      autoTimer = setInterval(function () {
        if (currentTurn >= 4) {
          stop();
          return;
        }
        renderTurn(currentTurn + 1, true);
      }, 450);
    });
  }

  PiDeck.onEnter("context-usage-how", start, stop);
})();

/* ---------- Slide 4: How to Use — mode switcher + typing ---------- */
(function initUsageSlide() {
  var tabSummary = document.getElementById("cu-tab-summary");
  var tabDetails = document.getElementById("cu-tab-details");
  var viewSummary = document.getElementById("cu-view-summary");
  var viewDetails = document.getElementById("cu-view-details");
  var cmdEl = document.getElementById("cu-usage-cmd");
  var lblEl = document.getElementById("cu-term-mode-lbl");
  var timerIds = [];

  function clearTimers() {
    timerIds.forEach(clearTimeout);
    timerIds = [];
  }

  function setMode(mode) {
    var isDet = mode === "details";
    if (tabSummary) {
      tabSummary.classList.toggle("is-active", !isDet);
      tabSummary.classList.toggle("cu-btn-ghost", isDet);
    }
    if (tabDetails) {
      tabDetails.classList.toggle("is-active", isDet);
      tabDetails.classList.toggle("cu-btn-ghost", !isDet);
    }
    if (viewSummary) viewSummary.classList.toggle("is-active", !isDet);
    if (viewDetails) viewDetails.classList.toggle("is-active", isDet);
    if (cmdEl) cmdEl.textContent = isDet ? "/context details" : "/context";
    if (lblEl) lblEl.textContent = isDet ? "details overlay" : "summary view";
  }

  function start() {
    clearTimers();
    setMode("summary");
    if (PiDeck.isStill()) return;
    if (cmdEl) cmdEl.textContent = "";
    var cmd = "/context";
    for (var i = 1; i <= cmd.length; i++) {
      (function (n) {
        timerIds.push(setTimeout(function () {
          if (cmdEl) cmdEl.textContent = cmd.slice(0, n);
        }, 120 + n * 48));
      })(i);
    }
  }

  if (tabSummary) {
    tabSummary.addEventListener("click", function () {
      clearTimers();
      setMode("summary");
    });
  }
  if (tabDetails) {
    tabDetails.addEventListener("click", function () {
      clearTimers();
      setMode("details");
    });
  }

  PiDeck.onEnter("context-usage-usage", start, clearTimers);
})();

})();
/* ===== gauge ===== */
;(function(){
/* ============================================================
   pi-gauge — slide interactions & animations
   Scoped cleanly inside the build IIFE; uses PiDeck.onEnter + PiDeck.isStill.
   ============================================================ */

var BOLT_HTML = '<span class="gauge-glyph gauge-glyph-bolt" aria-hidden="true"></span>';
var CLOCK_HTML = '<span class="gauge-glyph gauge-glyph-clock" aria-hidden="true"></span>';

function makeTimers() {
  var timers = [];
  var rafId = 0;
  return {
    at: function (ms, fn) {
      var id = setTimeout(fn, ms);
      timers.push(id);
      return id;
    },
    raf: function (fn) {
      rafId = requestAnimationFrame(fn);
      return rafId;
    },
    clear: function () {
      timers.forEach(function (id) { clearTimeout(id); });
      timers = [];
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }
  };
}

/* ---------- Slide 2: High TTFT vs Low t/s simulation ---------- */
(function () {
  var sec = document.getElementById("gauge-problem");
  if (!sec) return;
  var T = makeTimers();
  var blockContainers = [].slice.call(sec.querySelectorAll(".gauge-prob-blocks"));
  var BLOCK_COUNT = 18;

  blockContainers.forEach(function (el) {
    el.innerHTML = "";
    for (var i = 0; i < BLOCK_COUNT; i++) {
      el.appendChild(document.createElement("i"));
    }
  });

  function setStatic() {
    blockContainers.forEach(function (el) {
      var mode = el.getAttribute("data-case");
      var limit = mode === "a" ? 18 : 7;
      [].forEach.call(el.children, function (node, idx) {
        node.classList.toggle("on", idx < limit);
      });
    });
  }

  function reset() {
    T.clear();
    blockContainers.forEach(function (el) {
      [].forEach.call(el.children, function (node) {
        node.classList.remove("on");
      });
    });
  }

  function runLoop() {
    reset();
    var maxEnd = 0;
    blockContainers.forEach(function (el) {
      var mode = el.getAttribute("data-case");
      var waitMs = mode === "a" ? 1800 : 280;
      var stepMs = mode === "a" ? 45 : 290;
      var count = mode === "a" ? 18 : 11;
      for (var i = 0; i < count; i++) {
        (function (idx) {
          var t = waitMs + idx * stepMs;
          maxEnd = Math.max(maxEnd, t);
          T.at(t, function () {
            if (el.children[idx]) el.children[idx].classList.add("on");
          });
        })(i);
      }
    });
    T.at(maxEnd + 1800, runLoop);
  }

  PiDeck.onEnter(
    "gauge-problem",
    function () {
      if (PiDeck.isStill()) {
        setStatic();
        return;
      }
      runLoop();
    },
    reset
  );
})();

/* ---------- Slide 3: Interactive LLM call timeline ---------- */
(function () {
  var sec = document.getElementById("gauge-how");
  if (!sec) return;

  var T = makeTimers();
  var streamBox = document.getElementById("gauge-tl-stream");
  var ttftBar = document.getElementById("gauge-tl-ttft");
  var cursor = document.getElementById("gauge-tl-cursor");
  var markFirst = document.getElementById("gauge-mark-first");
  var spanTtft = document.getElementById("gauge-span-ttft");

  var simTitle = document.getElementById("gauge-sim-title");
  var simPhase = document.getElementById("gauge-sim-phase");
  var simHook = document.getElementById("gauge-sim-hook");
  var simPill = document.getElementById("gauge-sim-pill");
  var lblTtft = document.getElementById("gauge-lbl-ttft");
  var lblCalc = document.getElementById("gauge-lbl-calc");
  var spanTtftTxt = document.getElementById("gauge-span-ttft-txt");
  var spanStreamTxt = document.getElementById("gauge-span-stream-txt");
  var spanE2eTxt = document.getElementById("gauge-span-e2e-txt");

  var replayBtn = document.getElementById("gauge-replay-btn");
  var toggleBtn = document.getElementById("gauge-toggle-profile");
  var profileLabel = document.getElementById("gauge-profile-label");

  var BLOCKS = 32;
  streamBox.innerHTML = "";
  for (var i = 0; i < BLOCKS; i++) {
    streamBox.appendChild(document.createElement("i"));
  }

  var PROFILES = {
    fast: {
      key: "fast",
      btnText: "Profile: Fast (42.1 t/s)",
      title: "one LLM call \u00b7 84.2 tokens \u00b7 2.00s e2e",
      ttftMs: 412,
      ttftStr: "412ms",
      e2eMs: 2000,
      tokens: 84.2,
      finalTps: "42.1",
      streamTps: "53.0",
      calcText: "84.2 tok / 2.00s = 42.1 t/s",
      ttftPct: 21,
      animDurationMs: 2600,
      ticks: ["33.4", "38.2", "44.0", "40.8", "42.9", "41.7"],
      isSlow: false
    },
    slow: {
      key: "slow",
      btnText: "Profile: Slow (6.2 t/s)",
      title: "one LLM call \u00b7 18.6 tokens \u00b7 3.00s e2e",
      ttftMs: 1850,
      ttftStr: "1.85s",
      e2eMs: 3000,
      tokens: 18.6,
      finalTps: "6.2",
      streamTps: "16.2",
      calcText: "18.6 tok / 3.00s = 6.2 t/s",
      ttftPct: 62,
      animDurationMs: 3600,
      ticks: ["4.8", "5.5", "6.9", "6.0", "6.4"],
      isSlow: true
    }
  };

  var currentKey = "fast";

  function renderPill(tpsText, ttftText, state, isSlow) {
    simPill.classList.remove("is-slow", "is-waiting");
    if (state === "waiting") {
      simPill.classList.add("is-waiting");
      simPill.innerHTML = CLOCK_HTML + '<span class="gauge-ttft">&mdash;</span>';
      return;
    }
    if (isSlow) simPill.classList.add("is-slow");
    if (tpsText === null) {
      simPill.innerHTML = CLOCK_HTML + '<span class="gauge-ttft">' + ttftText + "</span>";
      return;
    }
    simPill.innerHTML =
      BOLT_HTML +
      '<span class="gauge-tps">' + tpsText + " t/s</span>" +
      CLOCK_HTML +
      '<span class="gauge-ttft">' + ttftText + "</span>";
  }

  function applyProfileLabels(p) {
    simTitle.textContent = p.title;
    lblTtft.textContent = "TTFT " + p.ttftStr;
    lblCalc.textContent = p.calcText;
    spanTtftTxt.textContent = "TTFT: " + p.ttftStr;
    spanStreamTxt.textContent = "stream: " + p.streamTps + " t/s";
    spanE2eTxt.textContent = "e2e denominator (request \u2192 message_end): " + p.finalTps + " t/s";
    markFirst.style.left = p.ttftPct + "%";
    spanTtft.style.width = p.ttftPct + "%";
    streamBox.classList.toggle("is-slow", p.isSlow);
    toggleBtn.classList.toggle("is-slow", p.isSlow);
    profileLabel.textContent = p.btnText;
  }

  function setFinalFrame() {
    var p = PROFILES[currentKey];
    applyProfileLabels(p);
    ttftBar.style.width = p.ttftPct + "%";
    cursor.style.left = "calc(100% - 3px)";
    [].forEach.call(streamBox.children, function (node) {
      node.classList.add("on");
    });
    simPhase.textContent = "message_end";
    simHook.textContent = "snapped to exact usage.output";
    renderPill(p.finalTps, p.ttftStr, "final", p.isSlow);
  }

  function playTimeline() {
    T.clear();
    var p = PROFILES[currentKey];
    applyProfileLabels(p);

    ttftBar.style.width = "0%";
    cursor.style.left = "0%";
    [].forEach.call(streamBox.children, function (node) {
      node.classList.remove("on");
    });
    simPhase.textContent = "before_provider_request";
    simHook.textContent = "waiting for first *_delta\u2026";
    renderPill(null, null, "waiting", p.isSlow);

    var startAt = performance.now();
    var ttftFrac = p.ttftPct / 100;
    var minWinFrac = Math.min(0.95, 500 / p.e2eMs);
    var lastTickBucket = -1;

    function step(now) {
      var elapsed = now - startAt;
      var prog = Math.min(1, elapsed / p.animDurationMs);

      cursor.style.left = "calc(" + (prog * 100).toFixed(2) + "% - 2px)";

      if (prog < ttftFrac) {
        var ttftFill = (prog / ttftFrac) * p.ttftPct;
        ttftBar.style.width = ttftFill.toFixed(2) + "%";
      } else {
        ttftBar.style.width = p.ttftPct + "%";
        var streamProg = (prog - ttftFrac) / (1 - ttftFrac);
        var activeBlocks = Math.floor(streamProg * BLOCKS);
        for (var i = 0; i < BLOCKS; i++) {
          streamBox.children[i].classList.toggle("on", i < activeBlocks);
        }

        if (prog < 1) {
          simPhase.textContent = "message_update";
          if (prog < minWinFrac) {
            simHook.textContent = "first *_delta arrived (< 500ms floor)";
            renderPill(null, p.ttftStr, "ttft", p.isSlow);
          } else {
            simHook.textContent = "throttled status write (~4/sec)";
            var bucket = Math.floor(((prog - minWinFrac) / (1 - minWinFrac)) * p.ticks.length);
            bucket = Math.max(0, Math.min(p.ticks.length - 1, bucket));
            if (bucket !== lastTickBucket) {
              lastTickBucket = bucket;
              renderPill(p.ticks[bucket], p.ttftStr, "stream", p.isSlow);
            }
          }
        }
      }

      if (prog < 1) {
        T.raf(step);
      } else {
        setFinalFrame();
      }
    }

    T.raf(step);
  }

  replayBtn.addEventListener("click", function () {
    playTimeline();
  });

  toggleBtn.addEventListener("click", function () {
    currentKey = currentKey === "fast" ? "slow" : "fast";
    playTimeline();
  });

  PiDeck.onEnter(
    "gauge-how",
    function () {
      if (PiDeck.isStill()) {
        setFinalFrame();
        return;
      }
      playTimeline();
    },
    function () {
      T.clear();
    }
  );
})();

})();
/* ===== faster ===== */
;(function(){
/* ===== pi-faster interactive deck logic ===== */

function fasterCreateTimers() {
  var timers = [];
  var rafs = [];
  return {
    at: function (ms, fn) {
      var id = setTimeout(fn, ms);
      timers.push(id);
      return id;
    },
    every: function (ms, fn) {
      var id = setInterval(fn, ms);
      timers.push(id);
      return id;
    },
    raf: function (fn) {
      var id = requestAnimationFrame(fn);
      rafs.push(id);
      return id;
    },
    clear: function () {
      timers.forEach(function (id) {
        clearTimeout(id);
        clearInterval(id);
      });
      rafs.forEach(function (id) {
        cancelAnimationFrame(id);
      });
      timers = [];
      rafs = [];
    },
  };
}

/* ---------- Slide 3: Interactive Payload Router ---------- */
(function () {
  var sec = document.getElementById("faster-how");
  if (!sec) return;

  var router = document.getElementById("faster-router");
  var cmdTxt = document.getElementById("faster-hub-cmd-txt");
  var stateTxt = document.getElementById("faster-hub-state-txt");
  var upliftVal = document.getElementById("faster-uplift-val");
  var upliftBadge = upliftVal ? upliftVal.closest(".faster-uplift-badge") : null;
  var simMult = document.getElementById("faster-sim-mult");
  var pktGroup = document.getElementById("faster-packets");
  var togBtns = [].slice.call(sec.querySelectorAll(".faster-tog-btn"));
  var lanes = [].slice.call(sec.querySelectorAll(".faster-lane"));
  var wires = [0, 1, 2, 3].map(function (i) {
    return document.getElementById("faster-wire-" + i);
  });

  var T = fasterCreateTimers();
  var isOn = true;
  var active = false;
  var packets = [];
  var nextSpawn = 0;
  var laneCursor = 0;
  var svgNS = "http://www.w3.org/2000/svg";

  var LANE_META = [
    { onHtml: '<code>speed: <em>"fast"</em></code><span class="faster-lane-extra">+ beta on <code>claude-opus-5</code></span>', offHtml: '<code class="pi-dim">payload untouched</code><span class="faster-lane-extra">fast mode off</span>' },
    { onHtml: '<code>service_tier: <em>"priority"</em></code><span class="faster-lane-extra">GPT, o-series, codex</span>', offHtml: '<code class="pi-dim">payload untouched</code><span class="faster-lane-extra">fast mode off</span>' },
    { onHtml: '<code>config.serviceTier: <em>"priority"</em></code><span class="faster-lane-extra">Vertex: <code>X-Vertex-AI-LLM-Shared-Request-Type</code></span>', offHtml: '<code class="pi-dim">payload untouched</code><span class="faster-lane-extra">fast mode off</span>' },
    { onHtml: '<code class="pi-dim">payload left untouched</code><span class="faster-lane-extra">no fast rule matched</span>', offHtml: '<code class="pi-dim">payload left untouched</code><span class="faster-lane-extra">no fast rule matched</span>' },
  ];

  function applyMode(on) {
    isOn = on;
    if (router) {
      router.classList.toggle("is-on", on);
      router.classList.toggle("is-off", !on);
    }
    togBtns.forEach(function (b) {
      b.classList.toggle("is-active", (b.dataset.mode === "on") === on);
    });
    if (cmdTxt) cmdTxt.textContent = on ? "/fast on" : "/fast off";
    if (stateTxt) stateTxt.textContent = on ? "fast active" : "standard mode";
    if (upliftVal) upliftVal.textContent = on ? "~2.0x" : "1.0x";
    if (upliftBadge) upliftBadge.classList.toggle("is-off", !on);
    if (simMult) simMult.textContent = on ? "~2.0x" : "1.0x";

    lanes.forEach(function (lane, idx) {
      var payload = lane.querySelector(".faster-lane-payload");
      var badge = lane.querySelector(".faster-lane-badge");
      if (payload && LANE_META[idx]) {
        payload.innerHTML = on ? LANE_META[idx].onHtml : LANE_META[idx].offHtml;
      }
      if (badge && idx < 3) {
        badge.textContent = on ? "matched" : "standard";
        badge.classList.toggle("coral", on);
        badge.classList.toggle("dim", !on);
      }
    });
  }

  function clearPackets() {
    packets = [];
    if (pktGroup) pktGroup.innerHTML = "";
  }

  function spawnPacket(laneIdx, initialProgress) {
    var wire = wires[laneIdx];
    if (!wire || !pktGroup) return;
    var len = wire.getTotalLength();
    var rect = document.createElementNS(svgNS, "rect");
    var isBypass = laneIdx === 3 || !isOn;
    var size = isBypass ? 8 : 10;
    rect.setAttribute("width", String(size));
    rect.setAttribute("height", String(size));
    rect.setAttribute("rx", "2");
    rect.setAttribute("fill", isBypass ? "#757d89" : laneIdx === 0 ? "#F09082" : laneIdx === 1 ? "#F1BE58" : "#F09082");
    pktGroup.appendChild(rect);

    var p = {
      el: rect,
      wire: wire,
      len: len,
      laneIdx: laneIdx,
      progress: initialProgress || 0,
      speed: isBypass ? 0.00055 : 0.00088,
      size: size,
    };
    positionPacket(p);
    packets.push(p);
  }

  function positionPacket(p) {
    var pt = p.wire.getPointAtLength(Math.min(1, Math.max(0, p.progress)) * p.len);
    p.el.setAttribute("x", String(pt.x - p.size / 2));
    p.el.setAttribute("y", String(pt.y - p.size / 2));
  }

  function pulseLane(idx) {
    var lane = lanes[idx];
    if (!lane || idx === 3 || !isOn) return;
    lane.classList.add("is-pulse");
    T.at(260, function () {
      lane.classList.remove("is-pulse");
    });
  }

  function renderStill() {
    clearPackets();
    applyMode(true);
    spawnPacket(0, 0.52);
    spawnPacket(1, 0.68);
    spawnPacket(2, 0.42);
    spawnPacket(3, 0.56);
  }

  var lastTs = 0;
  function tick(ts) {
    if (!active) return;
    if (!lastTs) lastTs = ts;
    var dt = Math.min(48, ts - lastTs);
    lastTs = ts;

    if (ts >= nextSpawn) {
      var target = laneCursor % 4;
      laneCursor += 1;
      spawnPacket(target, 0);
      nextSpawn = ts + (isOn ? 360 : 520);
    }

    for (var i = packets.length - 1; i >= 0; i--) {
      var p = packets[i];
      p.progress += dt * p.speed;
      if (p.progress >= 1) {
        pulseLane(p.laneIdx);
        if (p.el.parentNode) p.el.parentNode.removeChild(p.el);
        packets.splice(i, 1);
      } else {
        positionPacket(p);
      }
    }

    T.raf(tick);
  }

  togBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var nextOn = btn.dataset.mode === "on";
      if (nextOn === isOn) return;
      applyMode(nextOn);
      if (PiDeck.isStill()) {
        renderStill();
      } else {
        clearPackets();
        spawnPacket(0, 0.08);
        spawnPacket(1, 0.02);
        nextSpawn = performance.now() + 260;
      }
    });
  });

  function start() {
    T.clear();
    clearPackets();
    applyMode(true);
    if (PiDeck.isStill()) {
      renderStill();
      return;
    }
    active = true;
    lastTs = 0;
    laneCursor = 0;
    nextSpawn = 0;
    spawnPacket(0, 0.28);
    spawnPacket(1, 0.1);
    T.raf(tick);
  }

  function stop() {
    active = false;
    T.clear();
    clearPackets();
    lanes.forEach(function (l) {
      l.classList.remove("is-pulse");
    });
  }

  PiDeck.onEnter("faster-how", start, stop);
})();

/* ---------- Slide 4: Simulated /fast Terminal Session ---------- */
(function () {
  var term = document.getElementById("faster-use-term");
  var ind = document.getElementById("faster-use-ind");
  if (!term) return;

  var cmds = [].slice.call(term.querySelectorAll(".faster-tcmd"));
  var lines = [].slice.call(term.querySelectorAll(".faster-tline"));
  var outs = [].slice.call(term.querySelectorAll(".faster-tout"));
  var T = fasterCreateTimers();

  function reset() {
    T.clear();
    cmds.forEach(function (c) {
      c.textContent = "";
    });
    lines.forEach(function (l) {
      l.classList.remove("is-typing");
    });
    outs.forEach(function (o) {
      o.classList.remove("is-shown");
    });
    if (ind) ind.classList.remove("is-shown");
  }

  function showStill() {
    reset();
    cmds.forEach(function (c) {
      c.textContent = c.dataset.text || "";
    });
    outs.forEach(function (o) {
      o.classList.add("is-shown");
    });
    if (ind) ind.classList.add("is-shown");
  }

  function runLoop() {
    reset();
    var delay = 350;

    cmds.forEach(function (cmdEl, idx) {
      var text = cmdEl.dataset.text || "";
      var line = cmdEl.closest(".faster-tline");
      var out = outs[idx];

      T.at(delay, function () {
        if (line) line.classList.add("is-typing");
      });

      for (var k = 1; k <= text.length; k++) {
        (function (chIdx, atMs) {
          T.at(atMs, function () {
            cmdEl.textContent = text.slice(0, chIdx);
          });
        })(k, delay + k * 42);
      }

      delay += text.length * 42 + 220;

      T.at(delay, function () {
        if (line) line.classList.remove("is-typing");
        if (out) out.classList.add("is-shown");
        if (idx === 1 && ind) ind.classList.add("is-shown");
      });

      delay += 650;
    });

    T.at(delay + 3200, runLoop);
  }

  PiDeck.onEnter(
    "faster-usage",
    function () {
      if (PiDeck.isStill()) {
        showStill();
      } else {
        runLoop();
      }
    },
    reset
  );
})();

})();
/* ===== context-prune ===== */
;(function(){
// Interactive animations for pi-context-prune slides

(function () {
  // Slide 2: animated KB counter for stale tool output
  var probRaf = null;

  PiDeck.onEnter(
    "context-prune-problem",
    function (slide) {
      var el = slide.querySelector("#cp-bloat-kb");
      if (!el) return;

      if (PiDeck.isStill()) {
        el.textContent = "45.9 KB";
        return;
      }

      if (probRaf !== null) {
        cancelAnimationFrame(probRaf);
        probRaf = null;
      }

      var target = 45.9;
      var start = null;
      var duration = 1400;
      el.textContent = "0.0 KB";

      function step(ts) {
        if (start === null) start = ts + 250;
        var p = Math.max(0, Math.min(1, (ts - start) / duration));
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = (target * eased).toFixed(1) + " KB";
        if (p < 1 && slide.classList.contains("present")) {
          probRaf = requestAnimationFrame(step);
        } else {
          el.textContent = "45.9 KB";
          probRaf = null;
        }
      }

      probRaf = requestAnimationFrame(step);
    },
    function (slide) {
      if (probRaf !== null) {
        cancelAnimationFrame(probRaf);
        probRaf = null;
      }
      var el = slide.querySelector("#cp-bloat-kb");
      if (el) el.textContent = "45.9 KB";
    }
  );

  // Slide 3: interactive prune & context_tree_query recovery simulation
  var simTimers = [];
  var listenersBound = false;

  function clearSimTimers() {
    while (simTimers.length) {
      clearTimeout(simTimers.pop());
    }
  }

  function applySimState(slide, state) {
    var stage = slide.querySelector("#cp-sim-stage");
    var phase = slide.querySelector("#cp-sim-phase");
    var ctxSize = slide.querySelector("#cp-ctx-size");
    var btn = slide.querySelector("#cp-sim-btn");
    var t2State = slide.querySelector("#cp-idx-t2-state");
    if (!stage) return;

    stage.setAttribute("data-state", state);

    if (state === "raw") {
      if (phase) {
        phase.textContent = "1. raw outputs in prompt";
        phase.className = "pi-badge coral";
      }
      if (ctxSize) ctxSize.textContent = "29.4 KB raw";
      if (btn) btn.textContent = "✂ Prune Batch";
      if (t2State) t2State.textContent = "14.2 KB · kept";
    } else if (state === "pruned") {
      if (phase) {
        phase.textContent = "2. pruned · summary active";
        phase.className = "pi-badge olive";
      }
      if (ctxSize) ctxSize.textContent = "29.4 KB → 0.4 KB";
      if (btn) btn.textContent = "↺ Recover t2";
      if (t2State) t2State.textContent = "14.2 KB · indexed";
    } else {
      if (phase) {
        phase.textContent = "3. recovered via query";
        phase.className = "pi-badge coral";
      }
      if (ctxSize) ctxSize.textContent = "summary + t2 excerpt";
      if (btn) btn.textContent = "✂ Back to Pruned";
      if (t2State) t2State.textContent = "14.2 KB · queried";
    }
  }

  function runSequence(slide) {
    clearSimTimers();
    applySimState(slide, "raw");
    simTimers.push(
      setTimeout(function () {
        if (!slide.classList.contains("present")) return;
        applySimState(slide, "pruned");
      }, 900)
    );
    simTimers.push(
      setTimeout(function () {
        if (!slide.classList.contains("present")) return;
        applySimState(slide, "recovered");
      }, 2500)
    );
  }

  PiDeck.onEnter(
    "context-prune-how",
    function (slide) {
      if (!listenersBound) {
        listenersBound = true;
        var btn = slide.querySelector("#cp-sim-btn");
        var replay = slide.querySelector("#cp-sim-replay");

        if (btn) {
          btn.addEventListener("click", function () {
            clearSimTimers();
            var stage = slide.querySelector("#cp-sim-stage");
            var cur = stage ? stage.getAttribute("data-state") : "raw";
            if (cur === "raw") applySimState(slide, "pruned");
            else if (cur === "pruned") applySimState(slide, "recovered");
            else applySimState(slide, "pruned");
          });
        }

        if (replay) {
          replay.addEventListener("click", function () {
            runSequence(slide);
          });
        }
      }

      if (PiDeck.isStill()) {
        clearSimTimers();
        applySimState(slide, "recovered");
        return;
      }

      runSequence(slide);
    },
    function (slide) {
      clearSimTimers();
      applySimState(slide, "recovered");
    }
  );
})();

})();
/* ===== cache-graph ===== */
;(function(){
var root = document.getElementById("cache-graph-how");
if (root) {
  var SCENARIOS = {
    warmup: {
      badge: "warmup",
      turns: [
        { in: 1200, wr: 18800, rd: 0 },
        { in: 850, wr: 3150, rd: 18800 },
        { in: 780, wr: 2120, rd: 22100 },
        { in: 920, wr: 1850, rd: 25400 },
        { in: 840, wr: 1620, rd: 28900 },
        { in: 790, wr: 1480, rd: 31800 },
        { in: 860, wr: 1390, rd: 34900 },
        { in: 810, wr: 1320, rd: 37800 },
        { in: 760, wr: 1240, rd: 40600 },
        { in: 820, wr: 1180, rd: 43200 },
        { in: 790, wr: 1140, rd: 45800 },
        { in: 800, wr: 1100, rd: 48100 }
      ]
    },
    bust: {
      badge: "bust @ T6",
      bustIndex: 5,
      turns: [
        { in: 1200, wr: 18800, rd: 0 },
        { in: 850, wr: 3150, rd: 18800 },
        { in: 780, wr: 2120, rd: 22100 },
        { in: 880, wr: 1750, rd: 25600 },
        { in: 810, wr: 1520, rd: 28300 },
        { in: 2400, wr: 24400, rd: 4200 },
        { in: 1150, wr: 9800, rd: 19100 },
        { in: 940, wr: 4200, rd: 24800 },
        { in: 890, wr: 2600, rd: 29200 },
        { in: 850, wr: 1950, rd: 33400 },
        { in: 820, wr: 1600, rd: 36800 },
        { in: 790, wr: 1380, rd: 39800 }
      ]
    }
  };

  var barsHost = document.getElementById("cg-how-bars");
  var badgeEl = document.getElementById("cg-how-badge");
  var turnBadgeEl = document.getElementById("cg-insp-turn");
  var pctEl = document.getElementById("cg-insp-pct");
  var barRd = document.getElementById("cg-bar-rd");
  var barWr = document.getElementById("cg-bar-wr");
  var barIn = document.getElementById("cg-bar-in");
  var valRd = document.getElementById("cg-val-rd");
  var valWr = document.getElementById("cg-val-wr");
  var valIn = document.getElementById("cg-val-in");
  var aggEl = document.getElementById("cg-insp-agg");
  var replayBtn = document.getElementById("cg-how-replay");
  var tabs = [].slice.call(root.querySelectorAll(".cg-tab"));

  var currentScenario = "warmup";
  var timers = [];
  var cols = [];

  function fmt(n) {
    return Math.round(n).toLocaleString("en-US");
  }

  function hitPercent(t) {
    var denom = t.in + t.rd + t.wr;
    if (denom <= 0) return 0;
    return (t.rd / denom) * 100;
  }

  function clearTimers() {
    for (var i = 0; i < timers.length; i++) {
      clearTimeout(timers[i]);
    }
    timers = [];
  }

  function later(fn, ms) {
    timers.push(setTimeout(fn, ms));
  }

  function buildBars() {
    barsHost.innerHTML = "";
    cols = [];
    for (var i = 0; i < 12; i++) {
      var col = document.createElement("div");
      col.className = "cg-turn-col";
      col.setAttribute("role", "button");
      col.setAttribute("tabindex", "0");
      col.setAttribute("aria-label", "Inspect turn " + (i + 1));

      var pct = document.createElement("div");
      pct.className = "cg-turn-pct";
      pct.textContent = "0%";

      var stack = document.createElement("div");
      stack.className = "cg-turn-stack";

      var segRd = document.createElement("div");
      segRd.className = "cg-seg rd";
      var segWr = document.createElement("div");
      segWr.className = "cg-seg wr";
      var segIn = document.createElement("div");
      segIn.className = "cg-seg in";

      stack.appendChild(segRd);
      stack.appendChild(segWr);
      stack.appendChild(segIn);

      var lbl = document.createElement("div");
      lbl.className = "cg-turn-lbl";
      lbl.textContent = "T" + (i + 1);

      col.appendChild(pct);
      col.appendChild(stack);
      col.appendChild(lbl);

      (function (idx) {
        col.addEventListener("click", function () {
          clearTimers();
          fillAllImmediate(currentScenario);
          selectTurn(idx);
        });
        col.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            clearTimers();
            fillAllImmediate(currentScenario);
            selectTurn(idx);
          }
        });
      })(i);

      barsHost.appendChild(col);
      cols.push({ col: col, pct: pct, rd: segRd, wr: segWr, inSeg: segIn });
    }
  }

  function updateAggregate(turns, countLimit) {
    var sumIn = 0;
    var sumWr = 0;
    var sumRd = 0;
    var limit = Math.min(turns.length, countLimit);
    for (var i = 0; i < limit; i++) {
      sumIn += turns[i].in;
      sumWr += turns[i].wr;
      sumRd += turns[i].rd;
    }
    var denom = sumIn + sumWr + sumRd;
    var agg = denom > 0 ? (sumRd / denom) * 100 : 0;
    aggEl.textContent = agg.toFixed(1) + "%";
  }

  function setBarValues(idx, turn, isBust) {
    var item = cols[idx];
    if (!item) return;
    var total = turn.in + turn.wr + turn.rd;
    var pRd = total > 0 ? (turn.rd / total) * 100 : 0;
    var pWr = total > 0 ? (turn.wr / total) * 100 : 0;
    var pIn = total > 0 ? (turn.in / total) * 100 : 0;

    item.rd.style.height = pRd.toFixed(2) + "%";
    item.wr.style.height = pWr.toFixed(2) + "%";
    item.inSeg.style.height = pIn.toFixed(2) + "%";
    item.pct.textContent = Math.round(pRd) + "%";
    item.col.classList.toggle("is-bust", Boolean(isBust));
  }

  function clearBars() {
    for (var i = 0; i < cols.length; i++) {
      cols[i].rd.style.height = "0%";
      cols[i].wr.style.height = "0%";
      cols[i].inSeg.style.height = "0%";
      cols[i].pct.textContent = "—";
      cols[i].col.classList.remove("is-selected", "is-bust");
    }
  }

  function selectTurn(idx) {
    var sc = SCENARIOS[currentScenario];
    var turn = sc.turns[idx];
    if (!turn) return;

    for (var i = 0; i < cols.length; i++) {
      cols[i].col.classList.toggle("is-selected", i === idx);
    }

    var total = turn.in + turn.wr + turn.rd;
    var pct = hitPercent(turn);
    var isBustTurn = sc.bustIndex === idx;

    turnBadgeEl.textContent = isBustTurn ? "TURN #" + (idx + 1) + " · BUST" : "TURN #" + (idx + 1);
    turnBadgeEl.className = "pi-badge " + (isBustTurn ? "red" : "amber");
    pctEl.textContent = pct.toFixed(1) + "%";
    pctEl.style.color = isBustTurn ? "var(--red)" : "var(--amber)";

    barRd.style.width = (total > 0 ? (turn.rd / total) * 100 : 0).toFixed(1) + "%";
    barWr.style.width = (total > 0 ? (turn.wr / total) * 100 : 0).toFixed(1) + "%";
    barIn.style.width = (total > 0 ? (turn.in / total) * 100 : 0).toFixed(1) + "%";

    valRd.textContent = fmt(turn.rd);
    valWr.textContent = fmt(turn.wr);
    valIn.textContent = fmt(turn.in);
  }

  function fillAllImmediate(name) {
    var sc = SCENARIOS[name];
    for (var i = 0; i < sc.turns.length; i++) {
      setBarValues(i, sc.turns[i], sc.bustIndex === i);
    }
    updateAggregate(sc.turns, sc.turns.length);
  }

  function syncTabs() {
    for (var i = 0; i < tabs.length; i++) {
      var active = tabs[i].getAttribute("data-scenario") === currentScenario;
      tabs[i].classList.toggle("is-active", active);
    }
    badgeEl.textContent = SCENARIOS[currentScenario].badge;
  }

  function playScenario(name) {
    clearTimers();
    currentScenario = name;
    syncTabs();

    var sc = SCENARIOS[name];
    if (PiDeck.isStill()) {
      fillAllImmediate(name);
      selectTurn(name === "bust" ? sc.bustIndex : sc.turns.length - 1);
      return;
    }

    clearBars();
    for (var i = 0; i < sc.turns.length; i++) {
      (function (idx) {
        later(function () {
          setBarValues(idx, sc.turns[idx], sc.bustIndex === idx);
          selectTurn(idx);
          updateAggregate(sc.turns, idx + 1);
        }, 160 + idx * 145);
      })(i);
    }
  }

  for (var t = 0; t < tabs.length; t++) {
    tabs[t].addEventListener("click", function () {
      var next = this.getAttribute("data-scenario");
      if (next && SCENARIOS[next]) {
        playScenario(next);
      }
    });
  }

  if (replayBtn) {
    replayBtn.addEventListener("click", function () {
      playScenario(currentScenario);
    });
  }

  buildBars();

  PiDeck.onEnter(
    "cache-graph-how",
    function () {
      playScenario(currentScenario);
    },
    function () {
      clearTimers();
    }
  );
}

})();
/* ===== context-decisions ===== */
;(function(){
var THRESHOLD = 0.375;

var SCENARIOS = [
  {
    prompt: "> Review these validation changes for missing edge cases.",
    footer: "≡ 2/40 · ⚙ 1/15g (additive along branch)",
    items: [
      { name: "code-review", kind: "skill", score: 0.94 },
      { name: "test-edge-cases", kind: "skill", score: 0.82 },
      { name: "ext__git_diff", kind: "mcp", score: 0.71 },
      { name: "release-notes", kind: "skill", score: 0.16 },
      { name: "ui-polish", kind: "skill", score: 0.09 },
      { name: "mcp__slack", kind: "mcp", score: 0.06 }
    ]
  },
  {
    prompt: "> Prepare v6.0 release notes and changelog entries.",
    footer: "≡ 4/40 · ⚙ 2/15g (earlier picks preserved)",
    items: [
      { name: "release-notes", kind: "skill", score: 0.96 },
      { name: "changelog", kind: "skill", score: 0.88 },
      { name: "mcp__github", kind: "mcp", score: 0.74 },
      { name: "db-migrate", kind: "skill", score: 0.19 },
      { name: "a11y-audit", kind: "skill", score: 0.11 },
      { name: "mcp__postgres", kind: "mcp", score: 0.05 }
    ]
  },
  {
    prompt: "> Fix CSS spacing and focus contrast in settings dialog.",
    footer: "≡ 2/40 · ⚙ 1/15g (opt-in tool filtering)",
    items: [
      { name: "ui-polish", kind: "skill", score: 0.95 },
      { name: "a11y-audit", kind: "skill", score: 0.79 },
      { name: "mcp__playwright", kind: "mcp", score: 0.68 },
      { name: "k8s-debug", kind: "skill", score: 0.14 },
      { name: "sql-tuning", kind: "skill", score: 0.10 },
      { name: "mcp__jira", kind: "mcp", score: 0.08 }
    ]
  }
];

var activeIdx = 0;
var timeouts = [];
var intervals = [];
var boundSlide = null;

function clearTimers() {
  while (timeouts.length) clearTimeout(timeouts.pop());
  while (intervals.length) clearInterval(intervals.pop());
}

function addTimeout(fn, ms) {
  var id = setTimeout(fn, ms);
  timeouts.push(id);
  return id;
}

function makeEl(tag, className, text) {
  var el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function renderScenario(slide, idx, instant) {
  clearTimers();
  activeIdx = idx;
  var sc = SCENARIOS[idx] || SCENARIOS[0];

  var tabs = slide.querySelectorAll(".cd-tab");
  tabs.forEach(function (tab, i) {
    var active = i === idx;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", active ? "true" : "false");
  });

  var promptEl = slide.querySelector("#cd-active-prompt");
  var deciderCard = slide.querySelector("#cd-decider-card");
  var deciderSub = slide.querySelector("#cd-decider-sub");
  var scoreList = slide.querySelector("#cd-score-list");
  var advItems = slide.querySelector("#cd-adv-items");
  var prnItems = slide.querySelector("#cd-prn-items");
  var advNum = slide.querySelector("#cd-adv-num");
  var prnNum = slide.querySelector("#cd-prn-num");
  var advTag = slide.querySelector("#cd-adv-tag");
  var prnTag = slide.querySelector("#cd-prn-tag");
  var footerEl = slide.querySelector("#cd-how-footer");

  if (!scoreList || !advItems || !prnItems) return;

  if (promptEl) promptEl.textContent = sc.prompt;
  if (footerEl) footerEl.textContent = sc.footer;

  scoreList.textContent = "";
  advItems.textContent = "";
  prnItems.textContent = "";

  var rows = sc.items.map(function (item) {
    var row = makeEl("div", "cd-srow");

    var nameWrap = makeEl("div", "cd-sname-wrap");
    var kind = makeEl("span", "cd-skind " + item.kind, item.kind);
    var name = makeEl("span", "cd-sname", item.name);
    nameWrap.appendChild(kind);
    nameWrap.appendChild(name);

    var track = makeEl("div", "cd-strack");
    var fill = makeEl("i", "cd-sfill");
    track.appendChild(fill);

    var val = makeEl("span", "cd-sval", "0.00");
    var mark = makeEl("span", "cd-smark", "·");

    row.appendChild(nameWrap);
    row.appendChild(track);
    row.appendChild(val);
    row.appendChild(mark);
    scoreList.appendChild(row);

    return { item: item, row: row, fill: fill, val: val, mark: mark };
  });

  function settleRow(entry, noAnim) {
    var pass = entry.item.score >= THRESHOLD;
    entry.fill.style.width = Math.round(entry.item.score * 100) + "%";
    entry.val.textContent = entry.item.score.toFixed(2);
    entry.row.classList.add(pass ? "is-pass" : "is-fail");
    entry.mark.textContent = pass ? "✓" : "×";

    var chip = makeEl("div", "cd-bitem " + (pass ? "yes" : "no"));
    if (noAnim) chip.style.animation = "none";
    var label = makeEl("span", "", entry.item.name);
    var k = makeEl("span", "cd-bitem-kind", entry.item.kind);
    chip.appendChild(label);
    chip.appendChild(k);
    (pass ? advItems : prnItems).appendChild(chip);
  }

  var passTotal = sc.items.filter(function (x) { return x.score >= THRESHOLD; }).length;
  var failTotal = sc.items.length - passTotal;

  if (instant) {
    if (deciderCard) deciderCard.classList.remove("is-scanning");
    if (deciderSub) deciderSub.textContent = passTotal + " matched · " + failTotal + " below 0.375";
    rows.forEach(function (entry) { settleRow(entry, true); });
    if (advNum) advNum.textContent = String(passTotal);
    if (prnNum) prnNum.textContent = String(failTotal);
    if (advTag) advTag.textContent = passTotal + " active";
    if (prnTag) prnTag.textContent = failTotal + " skipped";
    return;
  }

  if (advNum) advNum.textContent = "0";
  if (prnNum) prnNum.textContent = "0";
  if (advTag) advTag.textContent = "scoring…";
  if (prnTag) prnTag.textContent = "scoring…";
  if (deciderCard) deciderCard.classList.add("is-scanning");
  if (deciderSub) deciderSub.textContent = "scoring " + sc.items.length + " candidates…";

  var advCount = 0;
  var prnCount = 0;

  rows.forEach(function (entry, i) {
    var startMs = 140 + i * 160;
    addTimeout(function () {
      entry.fill.style.width = Math.round(entry.item.score * 100) + "%";
      entry.val.textContent = entry.item.score.toFixed(2);
    }, startMs);

    addTimeout(function () {
      var pass = entry.item.score >= THRESHOLD;
      entry.row.classList.add(pass ? "is-pass" : "is-fail");
      entry.mark.textContent = pass ? "✓" : "×";

      var chip = makeEl("div", "cd-bitem " + (pass ? "yes" : "no"));
      chip.appendChild(makeEl("span", "", entry.item.name));
      chip.appendChild(makeEl("span", "cd-bitem-kind", entry.item.kind));
      (pass ? advItems : prnItems).appendChild(chip);

      if (pass) {
        advCount += 1;
        if (advNum) advNum.textContent = String(advCount);
        if (advTag) advTag.textContent = advCount + " active";
      } else {
        prnCount += 1;
        if (prnNum) prnNum.textContent = String(prnCount);
        if (prnTag) prnTag.textContent = prnCount + " skipped";
      }

      if (i === rows.length - 1) {
        if (deciderCard) deciderCard.classList.remove("is-scanning");
        if (deciderSub) deciderSub.textContent = passTotal + " matched · " + failTotal + " below 0.375";
      }
    }, startMs + 320);
  });
}

function bindControls(slide) {
  if (boundSlide === slide) return;
  boundSlide = slide;

  slide.querySelectorAll(".cd-tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      var idx = parseInt(tab.getAttribute("data-idx") || "0", 10);
      renderScenario(slide, isNaN(idx) ? 0 : idx, PiDeck.isStill());
    });
  });

  var replayBtn = slide.querySelector("#cd-how-replay");
  if (replayBtn) {
    replayBtn.addEventListener("click", function () {
      renderScenario(slide, activeIdx, PiDeck.isStill());
    });
  }
}

PiDeck.onEnter(
  "context-decisions-how",
  function (slide) {
    bindControls(slide);
    renderScenario(slide, activeIdx, PiDeck.isStill());
  },
  function () {
    clearTimers();
  }
);

})();
/* ===== checklist ===== */
;(function(){
/* Interactive dependency-aware checklist animation on slide 3 (#checklist-how). */
(function () {
  var STEPS = [
    {
      badge: "Step 1 / 5",
      ratio: "1/4 done",
      guardStatus: "active",
      traceCmd: '> checklist_create({ tasks: ["k7q", "m2x", "p9z", "r4d"] })',
      traceRes: "✓ 4 tasks initialized. p9z blocked by m2x; r4d blocked by p9z.",
      traceKind: "is-info",
      footer: { done: 1, ongoing: 1, ready: 0, blocked: 2, ratio: "1/4", note: "m2x in progress; 2 tasks blocked" },
      fsmActive: "ongoing",
      edge1: "is-blocking",
      edge2: "is-blocking",
      rows: {
        k7q: { state: "done", glyph: "✓", dep: "root", pill: "DONE" },
        m2x: { state: "ongoing", glyph: "●", dep: "root", pill: "PROG" },
        p9z: { state: "blocked", glyph: "⊘", dep: "← m2x", pill: "BLCK" },
        r4d: { state: "blocked", glyph: "⊘", dep: "← p9z", pill: "BLCK" },
      },
    },
    {
      badge: "Step 2 / 5",
      ratio: "1/4 done",
      guardStatus: "blocked!",
      traceCmd: '> checklist_update([{ id: "p9z", status: "ongoing" }])',
      traceRes: "✕ rejected: task p9z is blocked by m2x (status: ongoing)",
      traceKind: "is-err",
      footer: { done: 1, ongoing: 1, ready: 0, blocked: 2, ratio: "1/4", note: "guard blocked premature start on p9z" },
      fsmActive: "planned",
      edge1: "is-blocking",
      edge2: "is-blocking",
      denyId: "p9z",
      rows: {
        k7q: { state: "done", glyph: "✓", dep: "root", pill: "DONE" },
        m2x: { state: "ongoing", glyph: "●", dep: "root", pill: "PROG" },
        p9z: { state: "blocked", glyph: "⊘", dep: "← m2x", pill: "BLCK" },
        r4d: { state: "blocked", glyph: "⊘", dep: "← p9z", pill: "BLCK" },
      },
    },
    {
      badge: "Step 3 / 5",
      ratio: "2/4 done",
      guardStatus: "unblocked",
      traceCmd: '> checklist_update([{ id: "m2x", status: "done" }, { id: "p9z", status: "ongoing" }])',
      traceRes: "✓ m2x done → p9z dependency satisfied → p9z ongoing",
      traceKind: "is-ok",
      footer: { done: 2, ongoing: 1, ready: 0, blocked: 1, ratio: "2/4", note: "p9z unblocked & started" },
      fsmActive: "ongoing",
      edge1: "is-satisfied",
      edge2: "is-blocking",
      flashId: "p9z",
      rows: {
        k7q: { state: "done", glyph: "✓", dep: "root", pill: "DONE" },
        m2x: { state: "done", glyph: "✓", dep: "root", pill: "DONE" },
        p9z: { state: "ongoing", glyph: "●", dep: "m2x done", pill: "PROG" },
        r4d: { state: "blocked", glyph: "⊘", dep: "← p9z", pill: "BLCK" },
      },
    },
    {
      badge: "Step 4 / 5",
      ratio: "3/4 done",
      guardStatus: "unblocked",
      traceCmd: '> checklist_update([{ id: "p9z", status: "done" }, { id: "r4d", status: "ongoing" }])',
      traceRes: "✓ p9z done → r4d dependency satisfied → r4d ongoing",
      traceKind: "is-ok",
      footer: { done: 3, ongoing: 1, ready: 0, blocked: 0, ratio: "3/4", note: "r4d unblocked & started" },
      fsmActive: "ongoing",
      edge1: "is-satisfied",
      edge2: "is-satisfied",
      flashId: "r4d",
      rows: {
        k7q: { state: "done", glyph: "✓", dep: "root", pill: "DONE" },
        m2x: { state: "done", glyph: "✓", dep: "root", pill: "DONE" },
        p9z: { state: "done", glyph: "✓", dep: "m2x done", pill: "DONE" },
        r4d: { state: "ongoing", glyph: "●", dep: "p9z done", pill: "PROG" },
      },
    },
    {
      badge: "Step 5 / 5",
      ratio: "4/4 done",
      guardStatus: "complete",
      traceCmd: '> checklist_update([{ id: "r4d", status: "done" }])',
      traceRes: "✓ all 4 tasks done — session checklist complete!",
      traceKind: "is-ok",
      footer: { done: 4, ongoing: 0, ready: 0, blocked: 0, ratio: "4/4", note: "every dependency verified" },
      fsmActive: "done",
      edge1: "is-satisfied",
      edge2: "is-satisfied",
      flashId: "r4d",
      rows: {
        k7q: { state: "done", glyph: "✓", dep: "root", pill: "DONE" },
        m2x: { state: "done", glyph: "✓", dep: "root", pill: "DONE" },
        p9z: { state: "done", glyph: "✓", dep: "m2x done", pill: "DONE" },
        r4d: { state: "done", glyph: "✓", dep: "p9z done", pill: "DONE" },
      },
    },
  ];

  var timer = null;
  var currentStep = 2;
  var initialized = false;

  function clearTimer() {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  }

  function applyStep(idx, animate) {
    currentStep = idx;
    var s = STEPS[idx];
    var sec = document.getElementById("checklist-how");
    if (!sec) return;

    var badge = document.getElementById("cl-step-label");
    var ratio = document.getElementById("cl-progress-ratio");
    var guard = document.getElementById("cl-guard-status");
    var resEl = document.getElementById("cl-trace-res");
    var traceBody = document.getElementById("cl-trace-body");
    var edge1 = document.getElementById("cl-edge-m2x-p9z");
    var edge2 = document.getElementById("cl-edge-p9z-r4d");
    var footerEl = document.getElementById("cl-tui-footer");

    if (badge) badge.textContent = s.badge;
    if (ratio) ratio.textContent = s.ratio;
    if (guard) guard.textContent = s.guardStatus;

    if (traceBody) {
      var cmdEl = traceBody.querySelector(".cl-trace-cmd");
      if (cmdEl) cmdEl.textContent = s.traceCmd;
    }
    if (resEl) {
      resEl.textContent = s.traceRes;
      resEl.className = "cl-trace-res " + s.traceKind;
    }

    if (edge1) edge1.setAttribute("class", "cl-edge " + s.edge1);
    if (edge2) edge2.setAttribute("class", "cl-edge " + s.edge2);

    var rowEls = sec.querySelectorAll(".cl-dag-row");
    rowEls.forEach(function (row) {
      var id = row.getAttribute("data-id");
      var cfg = s.rows[id];
      if (!cfg) return;
      row.className = "cl-dag-row is-" + cfg.state;
      if (animate && s.denyId === id) {
        void row.offsetWidth;
        row.classList.add("is-denied");
      } else if (animate && s.flashId === id) {
        void row.offsetWidth;
        row.classList.add("is-flash");
      }
      var g = row.querySelector('[data-role="glyph"]');
      var d = row.querySelector('[data-role="dep"]');
      var p = row.querySelector('[data-role="pill"]');
      if (g) g.textContent = cfg.glyph;
      if (d) d.textContent = cfg.dep;
      if (p) p.textContent = cfg.pill;
    });

    if (footerEl) {
      var chk = '<svg class="cl-inline-chk" viewBox="0 0 14 14" width="14" height="14" aria-hidden="true"><rect width="14" height="14" rx="2" fill="#a3a473"/><path d="M3 7l2.5 2.5L11 4" stroke="#161d27" stroke-width="2" fill="none"/></svg>';
      var parts = ['<span class="cl-f-progress">' + chk + " " + s.footer.ratio + "</span>"];
      if (s.footer.done) parts.push('<span class="cl-f-item is-done">✓ ' + s.footer.done + "</span>");
      if (s.footer.ongoing) parts.push('<span class="cl-f-item is-ongoing">● ' + s.footer.ongoing + "</span>");
      if (s.footer.ready) parts.push('<span class="cl-f-item is-ready">○ ' + s.footer.ready + "</span>");
      if (s.footer.blocked) parts.push('<span class="cl-f-item is-blocked">⊘ ' + s.footer.blocked + "</span>");
      parts.push('<span class="cl-f-note">' + s.footer.note + "</span>");
      footerEl.innerHTML = parts.join("");
    }

    var fsmNodes = sec.querySelectorAll(".cl-fsm-node");
    fsmNodes.forEach(function (node) {
      var st = node.getAttribute("data-state");
      node.classList.remove("is-active", "is-done-active");
      if (st === s.fsmActive) {
        node.classList.add(st === "done" ? "is-done-active" : "is-active");
      }
    });
  }

  function scheduleNext() {
    clearTimer();
    var delay = currentStep === STEPS.length - 1 ? 2600 : 1750;
    timer = setTimeout(function () {
      var next = (currentStep + 1) % STEPS.length;
      applyStep(next, true);
      scheduleNext();
    }, delay);
  }

  function bindControls() {
    if (initialized) return;
    initialized = true;
    var stepBtn = document.getElementById("cl-step-btn");
    var replayBtn = document.getElementById("cl-replay-btn");
    if (stepBtn) {
      stepBtn.addEventListener("click", function () {
        clearTimer();
        var next = (currentStep + 1) % STEPS.length;
        applyStep(next, true);
      });
    }
    if (replayBtn) {
      replayBtn.addEventListener("click", function () {
        clearTimer();
        applyStep(0, true);
        if (!PiDeck.isStill()) {
          scheduleNext();
        }
      });
    }
  }

  PiDeck.onEnter(
    "checklist-how",
    function () {
      bindControls();
      clearTimer();
      if (PiDeck.isStill()) {
        applyStep(2, false);
        return;
      }
      applyStep(0, false);
      scheduleNext();
    },
    function () {
      clearTimer();
    }
  );
})();

})();
/* ===== subagent-manager ===== */
;(function(){
var timers = [];

function later(fn, ms) {
  var id = setTimeout(fn, ms);
  timers.push(id);
  return id;
}

function clearTimers() {
  timers.forEach(function (id) {
    clearTimeout(id);
  });
  timers = [];
}

(function () {
  var slide = document.getElementById("subagent-manager-how");
  if (!slide) return;

  var graph = document.getElementById("sm-graph");
  var treeTitle = document.getElementById("sm-tree-title");
  var ctxBadge = document.getElementById("sm-ctx-badge");
  var ctxDesc = document.getElementById("sm-ctx-desc");
  var rootLabel = document.getElementById("sm-root-label");
  var rootPath = document.getElementById("sm-root-path");

  var forkBtn = document.getElementById("sm-mode-fork");
  var freshBtn = document.getElementById("sm-mode-fresh");
  var steerBtn = document.getElementById("sm-steer-btn");
  var replayBtn = document.getElementById("sm-replay-btn");

  var nodeCoder = document.getElementById("sm-node-coder");
  var nodeResearcher = document.getElementById("sm-node-researcher");
  var nodeReviewer = document.getElementById("sm-node-reviewer");

  var pathCoder = document.getElementById("sm-path-coder");
  var pathResearcher = document.getElementById("sm-path-researcher");
  var pathReviewer = document.getElementById("sm-path-reviewer");

  var taskCoder = document.getElementById("sm-task-coder");
  var stCoder = document.getElementById("sm-st-coder");
  var stResearcher = document.getElementById("sm-st-researcher");
  var stReviewer = document.getElementById("sm-st-reviewer");

  var logSteer = document.getElementById("sm-log-steer");
  var logResult = document.getElementById("sm-log-result");
  var steerBox = document.getElementById("sm-steer-box");
  var steerInput = document.getElementById("sm-steer-input");
  var inspTokens = document.getElementById("sm-insp-tokens");

  var currentMode = "fork";
  var steered = false;

  function applyMode(mode) {
    currentMode = mode;
    var isFork = mode === "fork";
    forkBtn.classList.toggle("is-active", isFork);
    freshBtn.classList.toggle("is-active", !isFork);

    ctxBadge.textContent = isFork ? "fork:" : "fresh:";
    ctxBadge.className = "pi-badge " + (isFork ? "blue" : "amber");
    ctxDesc.textContent = isFork
      ? "inherits frozen parent conversation snapshot"
      : "independent root — starts clean with zero history";
    treeTitle.textContent = isFork
      ? "/agents tree · /root (fork:)"
      : "/agents tree · fresh roots (fresh:)";
    rootLabel.textContent = isFork ? "main" : "spawn";
    rootPath.textContent = isFork ? "/root" : "detached";

    pathCoder.textContent = isFork ? "/root/fix-auth" : "/fix-auth";
    pathResearcher.textContent = isFork ? "/root/retry-audit" : "/retry-audit";
    pathReviewer.textContent = isFork ? "/root/review-pr" : "/review-pr";
  }

  function applySteer(immediate) {
    steered = true;
    graph.classList.add("is-steered");
    nodeCoder.classList.add("is-steered");
    steerBtn.classList.add("is-steered");
    steerBtn.textContent = "Steered: add tests ✓";
    steerBox.classList.add("is-flash");
    steerInput.textContent = "add tests";
    logSteer.classList.add("is-on");

    stCoder.className = "pi-badge blue sm-w-badge";
    stCoder.textContent = "steered";
    taskCoder.textContent = "steer: add tests · running tests";

    if (immediate) {
      logResult.classList.add("is-on");
      inspTokens.textContent = "↑14.8k ↓4.2k";
    } else {
      later(function () {
        logResult.classList.add("is-on");
        inspTokens.textContent = "↑14.8k ↓4.2k";
      }, 650);
    }
  }

  function resetVisuals() {
    clearTimers();
    steered = false;
    graph.classList.remove("is-flowing", "is-steered");
    [nodeCoder, nodeResearcher, nodeReviewer].forEach(function (el) {
      el.classList.remove("is-visible", "is-steered");
    });
    steerBtn.classList.remove("is-steered");
    steerBtn.textContent = "Steer Coder";
    steerBox.classList.remove("is-flash");
    steerInput.textContent = "add tests";
    logSteer.classList.remove("is-on");
    logResult.classList.remove("is-on");
    inspTokens.textContent = "↑12.4k ↓3.1k";

    stCoder.className = "pi-badge dim sm-w-badge";
    stCoder.textContent = "starting";
    taskCoder.textContent = "edit auth.ts · running checks";

    stResearcher.className = "pi-badge dim sm-w-badge";
    stResearcher.textContent = "starting";

    stReviewer.className = "pi-badge dim sm-w-badge";
    stReviewer.textContent = "starting";
  }

  function runSequence() {
    resetVisuals();
    applyMode(currentMode);

    if (PiDeck.isStill()) {
      graph.classList.add("is-flowing");
      [nodeCoder, nodeResearcher, nodeReviewer].forEach(function (el) {
        el.classList.add("is-visible");
      });
      stResearcher.className = "pi-badge green sm-w-badge";
      stResearcher.textContent = "done";
      stReviewer.className = "pi-badge blue sm-w-badge";
      stReviewer.textContent = "running";
      applySteer(true);
      return;
    }

    later(function () {
      graph.classList.add("is-flowing");
      nodeCoder.classList.add("is-visible");
    }, 220);

    later(function () {
      nodeResearcher.classList.add("is-visible");
    }, 420);

    later(function () {
      nodeReviewer.classList.add("is-visible");
    }, 620);

    later(function () {
      if (!steered) {
        stCoder.className = "pi-badge amber sm-w-badge";
        stCoder.textContent = "running";
      }
      stResearcher.className = "pi-badge amber sm-w-badge";
      stResearcher.textContent = "running";
      stReviewer.className = "pi-badge blue sm-w-badge";
      stReviewer.textContent = "running";
    }, 950);

    later(function () {
      stResearcher.className = "pi-badge green sm-w-badge";
      stResearcher.textContent = "done";
    }, 1850);
  }

  forkBtn.addEventListener("click", function () {
    applyMode("fork");
  });

  freshBtn.addEventListener("click", function () {
    applyMode("fresh");
  });

  steerBtn.addEventListener("click", function () {
    [nodeCoder, nodeResearcher, nodeReviewer].forEach(function (el) {
      el.classList.add("is-visible");
    });
    graph.classList.add("is-flowing");
    applySteer(false);
  });

  replayBtn.addEventListener("click", function () {
    runSequence();
  });

  PiDeck.onEnter(
    "subagent-manager-how",
    function () {
      runSequence();
    },
    function () {
      clearTimers();
    }
  );
})();

})();
/* ===== background-monitor ===== */
;(function(){
(function () {
  var ROUTINE_LINES = [
    { src: "build", text: "compiling src/broker.ts (142 ms)" },
    { src: "tests", text: "ok 18 - journal cursor boundary preserved" },
    { src: "logs",  text: "2026-11-30T02:55:11Z GET /health 200 2ms" },
    { src: "build", text: "compiling src/manager.ts (98 ms)" },
    { src: "logs",  text: "2026-11-30T02:55:13Z worker heartbeat ok" },
    { src: "tests", text: "ok 42 - tmux server isolation verified" },
    { src: "logs",  text: "2026-11-30T02:55:15Z POST /api/jobs 201 11ms" },
    { src: "build", text: "emitting dist/index.js & dist/index.d.ts" }
  ];

  var MATCH_LINE = {
    src: "logs",
    text: "error: ECONNREFUSED 127.0.0.1:5432 (db failed)",
    hit: true
  };

  var WAVE_FLAT = "M0 42 L440 42";
  var WAVE_SPIKE =
    "M0 42 H118 L132 14 L146 62 L160 22 L172 42 H248 L262 6 L278 66 L292 34 L304 42 H440";

  PiDeck.onEnter(
    "background-monitor-how",
    function (slide) {
      var handles = (slide._bmHandles = { timers: [], intervals: [] });
      var linesEl = slide.querySelector("#bm-stream-lines");
      var waveCard = slide.querySelector("#bm-wave-card");
      var wavePath = slide.querySelector("#bm-sim-wave-path");
      var wakePill = slide.querySelector("#bm-wake-pill");
      var linesSeenEl = slide.querySelector("#bm-lines-seen");
      var tokensSavedEl = slide.querySelector("#bm-tokens-saved");
      var frameBadge = slide.querySelector("#bm-frame-badge");
      var alertBox = slide.querySelector("#bm-alert-box");
      var alertBadge = slide.querySelector("#bm-alert-badge");
      var alertJson = slide.querySelector("#bm-alert-json");
      var logsJob = slide.querySelector('.bm-sim-job[data-job="logs"]');
      var logsSt = slide.querySelector("#bm-job-logs-st");
      var injectBtn = slide.querySelector("#bm-inject-btn");
      var replayBtn = slide.querySelector("#bm-replay-btn");

      if (!linesEl || !wavePath) return;

      var seq = 104;
      var scanned = 0;
      var cursor = 0;
      var spiked = false;

      function clearAll() {
        handles.timers.forEach(clearTimeout);
        handles.intervals.forEach(clearInterval);
        handles.timers = [];
        handles.intervals = [];
      }

      function appendLine(entry) {
        seq += 1;
        scanned += 1;
        var row = document.createElement("div");
        row.className = "bm-log-line" + (entry.hit ? " is-hit" : "");

        var srcSpan = document.createElement("span");
        srcSpan.className = "bm-log-src";
        srcSpan.textContent = "[" + entry.src + "]";

        var txtSpan = document.createElement("span");
        txtSpan.className = "bm-log-txt";
        txtSpan.textContent = entry.text;

        var tagSpan = document.createElement("span");
        tagSpan.className = "bm-log-tag";
        tagSpan.textContent = entry.hit ? "MATCH" : "skip";

        row.appendChild(srcSpan);
        row.appendChild(txtSpan);
        row.appendChild(tagSpan);
        linesEl.appendChild(row);

        while (linesEl.children.length > 6) {
          linesEl.removeChild(linesEl.firstElementChild);
        }
        if (frameBadge) frameBadge.textContent = "seq #" + seq;
        if (linesSeenEl) linesSeenEl.textContent = "Lines scanned: " + scanned;
      }

      function triggerWake() {
        if (spiked) return;
        spiked = true;
        appendLine(MATCH_LINE);

        wavePath.setAttribute("d", WAVE_SPIKE);
        if (waveCard) waveCard.classList.add("is-spiked");
        if (wakePill) {
          wakePill.className = "pi-badge red";
          wakePill.textContent = "WAKE-UP FIRED";
        }
        if (tokensSavedEl) {
          tokensSavedEl.textContent = "bgmon_inspect triggered once";
        }
        if (alertBox) alertBox.classList.add("is-fired");
        if (alertBadge) {
          alertBadge.className = "pi-badge red";
          alertBadge.textContent = "WAKE-UP FIRED";
        }
        if (alertJson) {
          alertJson.innerHTML =
            '<code>{"monitorId":"logs","kind":"regex","delivery":"wake","seq":' +
            seq +
            "}</code>";
        }
        if (logsJob) logsJob.classList.add("is-alert");
        if (logsSt) {
          logsSt.className = "pi-badge red";
          logsSt.textContent = "matched";
        }
      }

      function resetSim() {
        clearAll();
        seq = 104;
        scanned = 0;
        cursor = 0;
        spiked = false;
        linesEl.innerHTML = "";
        wavePath.setAttribute("d", WAVE_FLAT);
        if (waveCard) waveCard.classList.remove("is-spiked");
        if (wakePill) {
          wakePill.className = "pi-badge dim";
          wakePill.textContent = "SILENT · 0 INTERRUPTS";
        }
        if (linesSeenEl) linesSeenEl.textContent = "Lines scanned: 0";
        if (tokensSavedEl) tokensSavedEl.textContent = "Unmatched lines stay silent";
        if (frameBadge) frameBadge.textContent = "seq #104";
        if (alertBox) alertBox.classList.remove("is-fired");
        if (alertBadge) {
          alertBadge.className = "pi-badge dim";
          alertBadge.textContent = "WATCH ARMED";
        }
        if (alertJson) {
          alertJson.innerHTML =
            "waiting for line matching <code>/error|failed/i</code>&hellip;";
        }
        if (logsJob) logsJob.classList.remove("is-alert");
        if (logsSt) {
          logsSt.className = "pi-badge olive";
          logsSt.textContent = "watching";
        }
      }

      function startLive() {
        resetSim();
        appendLine(ROUTINE_LINES[0]);
        appendLine(ROUTINE_LINES[1]);
        cursor = 2;

        var iv = setInterval(function () {
          if (!slide.classList.contains("present")) return;
          if (!spiked && cursor >= 5) {
            triggerWake();
            clearInterval(iv);
            return;
          }
          appendLine(ROUTINE_LINES[cursor % ROUTINE_LINES.length]);
          cursor += 1;
        }, 650);
        handles.intervals.push(iv);
      }

      if (injectBtn) {
        injectBtn.onclick = function () {
          if (!spiked) {
            triggerWake();
          } else {
            resetSim();
            appendLine(ROUTINE_LINES[0]);
            appendLine(ROUTINE_LINES[2]);
            triggerWake();
          }
        };
      }
      if (replayBtn) {
        replayBtn.onclick = function () {
          if (PiDeck.isStill()) return;
          startLive();
        };
      }

      if (PiDeck.isStill()) {
        resetSim();
        appendLine(ROUTINE_LINES[0]);
        appendLine(ROUTINE_LINES[1]);
        appendLine(ROUTINE_LINES[2]);
        appendLine(ROUTINE_LINES[4]);
        triggerWake();
        return;
      }

      startLive();
    },
    function (slide) {
      var handles = slide._bmHandles;
      if (handles) {
        handles.timers.forEach(clearTimeout);
        handles.intervals.forEach(clearInterval);
        slide._bmHandles = null;
      }
    }
  );
})();

})();
/* ===== gh-footer ===== */
;(function(){
var SVG_PR =
  '<svg class="ghf-g {{COLOR}}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
  '<circle cx="6" cy="5.5" r="2.3"/><circle cx="6" cy="18.5" r="2.3"/><circle cx="18" cy="18.5" r="2.3"/>' +
  '<path d="M6 7.8v8.4M18 16.2V9.5a3 3 0 0 0-3-3h-3.5M13.8 3.8 11.2 6.5l2.6 2.7"/>' +
  "</svg>";

var ICONS = {
  ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m8.2 12.4 2.7 2.7 5.2-5.6"/></svg>',
  warn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.4 2.1"/></svg>',
  bad: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m9.2 9.2 5.6 5.6M14.8 9.2l-5.6 5.6"/></svg>',
};

var CI_STATES = [
  {
    name: "All Running",
    p: 0,
    r: 4,
    f: 0,
    prColor: "ok",
    cap: "0 passed (hidden) · 4 running · 0 failed (hidden)",
  },
  {
    name: "Mixed Pass / Running",
    p: 3,
    r: 1,
    f: 0,
    prColor: "ok",
    cap: "3 passed · 1 running · 0 failed (hidden)",
  },
  {
    name: "Failed Alert",
    p: 2,
    r: 1,
    f: 1,
    prColor: "ok",
    cap: "2 passed · 1 running · 1 failed",
  },
  {
    name: "Clean Merge Ready",
    p: 4,
    r: 0,
    f: 0,
    prColor: "ok",
    cap: "4 passed · 0 running & 0 failed hidden",
  },
];

function renderState(section, index, animate) {
  var state = CI_STATES[index] || CI_STATES[0];
  var bar = section.querySelector("#ghf-live-bar");
  var cap = section.querySelector("#ghf-state-caption");
  var tabs = section.querySelectorAll(".ghf-tab[data-state]");

  if (bar) {
    var part = function (cls, count) {
      if (!count) return "";
      return (
        '<span class="ghf-c ' +
        cls +
        (animate ? " in" : "") +
        '">' +
        ICONS[cls] +
        count +
        "</span>"
      );
    };
    var checks = part("ok", state.p) + part("warn", state.r) + part("bad", state.f);
    bar.innerHTML =
      SVG_PR.replace("{{COLOR}}", state.prColor) +
      '<span class="ghf-num">#41208</span>' +
      (checks ? '<span class="ghf-sep">&middot;</span>' + checks : "");
  }

  if (cap) {
    cap.textContent = state.cap;
  }

  for (var i = 0; i < tabs.length; i++) {
    var tab = tabs[i];
    if (Number(tab.getAttribute("data-state")) === index) {
      tab.classList.add("is-active");
    } else {
      tab.classList.remove("is-active");
    }
  }

  updateWidgetCard(section, "passed", state.p, "is-ok");
  updateWidgetCard(section, "running", state.r, "is-warn");
  updateWidgetCard(section, "failed", state.f, "is-bad");
}

function updateWidgetCard(section, key, val, activeClass) {
  var card = section.querySelector('.ghf-wv-card[data-w="' + key + '"]');
  var out = section.querySelector("#ghf-wv-" + key);
  if (!card || !out) return;

  card.classList.remove("is-ok", "is-warn", "is-bad", "is-hidden");
  if (val > 0) {
    card.classList.add(activeClass);
    out.textContent = String(val);
  } else {
    card.classList.add("is-hidden");
    out.textContent = "null (hidden)";
  }
}

var machineTimer = null;
var machineIdx = 1;
var machineListenersBound = false;

function stopMachine() {
  if (machineTimer !== null) {
    clearInterval(machineTimer);
    machineTimer = null;
  }
}

function startMachine(section) {
  stopMachine();
  var isStill = window.PiDeck && window.PiDeck.isStill();

  if (isStill) {
    machineIdx = 1;
    renderState(section, machineIdx, false);
    return;
  }

  machineIdx = 0;
  renderState(section, machineIdx, true);

  var restartInterval = function () {
    stopMachine();
    machineTimer = setInterval(function () {
      machineIdx = (machineIdx + 1) % CI_STATES.length;
      renderState(section, machineIdx, true);
    }, 2400);
  };

  if (!machineListenersBound) {
    machineListenersBound = true;
    var btn = section.querySelector("#ghf-cycle-btn");
    if (btn) {
      btn.addEventListener("click", function () {
        machineIdx = (machineIdx + 1) % CI_STATES.length;
        renderState(section, machineIdx, true);
        restartInterval();
      });
    }
    var tabs = section.querySelectorAll(".ghf-tab[data-state]");
    for (var i = 0; i < tabs.length; i++) {
      (function (tabEl) {
        tabEl.addEventListener("click", function () {
          var next = Number(tabEl.getAttribute("data-state"));
          if (!isNaN(next)) {
            machineIdx = next;
            renderState(section, machineIdx, true);
            restartInterval();
          }
        });
      })(tabs[i]);
    }
  }

  restartInterval();
}

if (window.PiDeck && typeof window.PiDeck.onEnter === "function") {
  window.PiDeck.onEnter("gh-footer-how", startMachine, stopMachine);
}

var countRaf = null;

function stopCounters() {
  if (countRaf !== null) {
    cancelAnimationFrame(countRaf);
    countRaf = null;
  }
}

function startCounters(section) {
  stopCounters();
  var nums = section.querySelectorAll("[data-count]");
  if (!nums.length) return;

  if (window.PiDeck && window.PiDeck.isStill()) {
    for (var i = 0; i < nums.length; i++) {
      nums[i].textContent = nums[i].getAttribute("data-count");
    }
    return;
  }

  for (var j = 0; j < nums.length; j++) {
    nums[j].textContent = "0";
  }

  var t0 = performance.now();
  var tick = function (now) {
    var elapsed = now - t0;
    for (var k = 0; k < nums.length; k++) {
      var el = nums[k];
      var end = Number(el.getAttribute("data-count")) || 0;
      var delay = 180 * k + 150;
      var progress = Math.min(1, Math.max(0, (elapsed - delay) / 900));
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(end * eased));
    }
    if (elapsed < 1800) {
      countRaf = requestAnimationFrame(tick);
    } else {
      countRaf = null;
    }
  };
  countRaf = requestAnimationFrame(tick);
}

if (window.PiDeck && typeof window.PiDeck.onEnter === "function") {
  window.PiDeck.onEnter("gh-footer-advantage", startCounters, stopCounters);
}

})();