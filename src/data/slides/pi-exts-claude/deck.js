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

/* ===== context-usage ===== */
;(function(){
function runCounts(sec) {
  var still = document.documentElement.classList.contains('pi-still');
  sec.querySelectorAll('.cu-count').forEach(function (el) {
    var to = parseInt(el.getAttribute('data-to'), 10) || 0;
    var suf = el.getAttribute('data-suf') || '';
    var cur = el.__cuRaf; if (cur) cancelAnimationFrame(cur);
    if (still) { el.textContent = to + suf; return; }
    var start = null, delay = 600, dur = 1100;
    el.textContent = 0 + suf;
    function tick(t) {
      if (start === null) start = t;
      var p = Math.min(1, Math.max(0, (t - start - delay) / dur));
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e) + suf;
      if (p < 1) el.__cuRaf = requestAnimationFrame(tick);
    }
    el.__cuRaf = requestAnimationFrame(tick);
  });
}
function resetCounts(sec) {
  sec.querySelectorAll('.cu-count').forEach(function (el) {
    if (el.__cuRaf) cancelAnimationFrame(el.__cuRaf);
    el.textContent = (el.getAttribute('data-to') || '0') + (el.getAttribute('data-suf') || '');
  });
}
PiDeck.onEnter('context-usage-6', runCounts, resetCounts);
PiDeck.onEnter('context-usage-8', runCounts, resetCounts);

})();
/* ===== gauge ===== */
;(function(){
(function () {
  var still = function () { return document.documentElement.classList.contains('pi-still'); };

  // slide 5: amber token blocks along the track
  var tl = document.querySelector('#gauge-5 .g-t-blocks');
  if (tl) {
    var h = '';
    for (var i = 0; i < 38; i++) {
      h += '<rect class="g-t-blk" style="--d:' + (0.9 + i * 0.045).toFixed(2) + 's" x="' + (278 + i * 22.3).toFixed(1) + '" y="62" width="14" height="34" fill="#F1BE58"/>';
    }
    tl.innerHTML = h;
  }

  // slide 8: illustrative per-call bars
  var tps = [38, 44, 41, 52, 47, 36, 55, 49, 43, 58, 51, 46, 40, 53];
  var ttft = [55, 40, 48, 30, 62, 70, 35, 42, 50, 28, 38, 45, 66, 33];
  function bars(id, arr, max) {
    var el = document.getElementById(id); if (!el) return;
    el.innerHTML = arr.map(function (v, i) {
      return '<i style="height:' + Math.round(v / max * 100) + '%;--d:' + (0.5 + i * 0.07).toFixed(2) + 's"></i>';
    }).join('');
  }
  bars('gauge-bars-tps', tps, 60);
  bars('gauge-bars-ttft', ttft, 75);

  // slide 4: live ticking pill
  var raf = 0, timer = 0;
  function run(sec) {
    var tpsEl = sec.querySelector('.g-tps'), ttEl = sec.querySelector('.g-ttft');
    cancelAnimationFrame(raf);
    if (still()) { tpsEl.textContent = '42.1'; ttEl.textContent = '412ms'; return; }
    tpsEl.textContent = '0.0'; ttEl.textContent = '—';
    var t0 = performance.now();
    (function tick(now) {
      var t = (now - t0) / 1000;
      if (t > .9) ttEl.textContent = '412ms';
      var p = Math.min(1, Math.max(0, (t - .9) / 2.2));
      var e = 1 - Math.pow(1 - p, 3);
      var v = 42.1 * e + (p < 1 ? Math.sin(t * 9) * 3 * (1 - p) : 0);
      tpsEl.textContent = Math.max(0, v).toFixed(1);
      if (p < 1) raf = requestAnimationFrame(tick); else tpsEl.textContent = '42.1';
    })(t0);
  }
  PiDeck.onEnter('gauge-4', run, function () { cancelAnimationFrame(raf); });
})();

})();
/* ===== faster ===== */
;(function(){
var still = document.documentElement.classList.contains('pi-still');
function $(s, r) { return (r || document).querySelector(s); }
function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

// slide 4: pixel-block race lanes
$$('#faster-4 .faster-seg').forEach(function (el) {
  var fast = el.getAttribute('data-k') === 'fast';
  for (var i = 0; i < 24; i++) {
    var b = document.createElement('i');
    b.style.setProperty('--dl', (0.9 + i * (fast ? 0.07 : 0.14)) + 's');
    el.appendChild(b);
  }
});

// slide 2: elapsed clock
var clockT;
PiDeck.onEnter('faster-2', function () {
  var el = $('#faster-clock'); var t0 = Date.now();
  function fmt(s) { return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  if (still) { el.textContent = fmt(47); return; }
  el.textContent = '0:00';
  clockT = setInterval(function () {
    var p = Math.min(1, (Date.now() - t0) / 6000);
    el.textContent = fmt(Math.round(47 * p));
    if (p >= 1) clearInterval(clockT);
  }, 60);
}, function () { clearInterval(clockT); });

// slide 6: self-typing terminal
var timers = [];
PiDeck.onEnter('faster-6', function () {
  var lines = $$('#faster-6 .faster-tln'), foot = $('#faster-tf');
  timers.forEach(clearTimeout); timers = [];
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  lines.forEach(function (l) {
    var t = $('.t', l);
    if (still) { if (t) t.textContent = l.getAttribute('data-text'); l.classList.add('on'); }
    else { l.classList.remove('on'); if (t) t.textContent = ''; }
  });
  if (still) { foot.classList.add('on'); return; }
  foot.classList.remove('on');
  var at = 900;
  lines.forEach(function (l) {
    if (l.getAttribute('data-k') === 'cmd') {
      var txt = l.getAttribute('data-text'), t = $('.t', l);
      later(function () { l.classList.add('on'); }, at);
      for (var i = 1; i <= txt.length; i++) (function (i) {
        later(function () { t.textContent = txt.slice(0, i); }, at + 120 + i * 55);
      })(i);
      at += 120 + txt.length * 55 + 350;
    } else {
      later(function () { l.classList.add('on'); if (l.hasAttribute('data-foot')) foot.classList.add('on'); }, at);
      at += 650;
    }
  });
}, function () { timers.forEach(clearTimeout); timers = []; });

})();
/* ===== context-prune ===== */
;(function(){
var still = function () { return document.documentElement.classList.contains('pi-still'); };
var fmt = function (n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
var ease = function (t) { return 1 - Math.pow(1 - t, 3); };

// slide 2: running token total, in step with the rows appearing
(function () {
  var timers = [], raf = 0;
  var rows = [[0.5, 45], [0.85, 120], [1.2, 3400], [1.55, 200], [1.9, 15], [2.25, 2800], [2.6, 180]];
  function tween(el, from, to, ms) {
    var t0 = performance.now();
    cancelAnimationFrame(raf);
    (function step(now) {
      var k = Math.min(1, (now - t0) / ms);
      el.textContent = fmt(from + (to - from) * ease(k));
      if (k < 1) raf = requestAnimationFrame(step);
    })(t0);
  }
  PiDeck.onEnter('context-prune-2', function (s) {
    var el = s.querySelector('#cp-total');
    if (still()) { el.textContent = '6,760'; return; }
    el.textContent = '0';
    var sum = 0, prev = 0;
    rows.forEach(function (r) {
      sum += r[1];
      var target = sum, from;
      timers.push(setTimeout(function () { from = prev; prev = target; tween(el, from, target, 420); }, r[0] * 1000));
    });
  }, function (s) {
    timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf);
    s.querySelector('#cp-total').textContent = '6,760';
  });
})();

// slide 8: stale context shrinks from ~6,760 to ~200
(function () {
  var raf = 0, to = 0;
  var FROM = 6760, TO = 200;
  function set(s, v) {
    s.querySelector('#cp-now').textContent = fmt(v);
    var p = Math.max(v / FROM * 100, 3);
    s.querySelector('#cp-fill').style.width = p + '%';
    s.querySelector('#cp-end').style.left = p + '%';
  }
  PiDeck.onEnter('context-prune-8', function (s) {
    if (still()) { set(s, TO); return; }
    set(s, FROM);
    to = setTimeout(function () {
      var t0 = performance.now(), ms = 1500;
      (function step(now) {
        var k = Math.min(1, (now - t0) / ms), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        set(s, FROM + (TO - FROM) * e);
        if (k < 1) raf = requestAnimationFrame(step);
      })(t0);
    }, 1200);
  }, function (s) { clearTimeout(to); cancelAnimationFrame(raf); set(s, FROM); });
})();

})();
/* ===== cache-graph ===== */
;(function(){
var still = function () { return document.documentElement.classList.contains('pi-still'); };
var timers = [];
function clearT() { timers.forEach(function (t) { clearTimeout(t); clearInterval(t); }); timers = []; }
function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }

/* slide 5: count hit% up */
PiDeck.onEnter('cache-graph-5', function (s) {
  var el = s.querySelector('#cg-res'); if (!el) return;
  if (still()) { el.textContent = '95.0%'; return; }
  el.textContent = '0.0%';
  later(function () {
    var t0 = performance.now(), dur = 1100;
    var iv = setInterval(function () {
      var k = Math.min(1, (performance.now() - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = (95 * e).toFixed(1) + '%';
      if (k >= 1) clearInterval(iv);
    }, 30);
    timers.push(iv);
  }, 2000);
}, function () { clearT(); });

/* slide 6: type command, draw chart, cycle views */
var VIEWS = ['Per-turn (%)', 'Cumulative (aggregate) %', 'Cumulative (aggregate) total'];
var N = 28;
function series(view) {
  var a = [];
  for (var i = 0; i < N; i++) {
    var v;
    if (view === 0) { v = i < 1 ? 6 : (i === 14 ? 44 : (i === 3 ? 78 : (i === 20 ? 86 : 90 + (i % 5)))); }
    else if (view === 1) { v = 40 + 55 * (1 - Math.exp(-i / 6)); }
    else { v = 8 + i * 3.2; }
    a.push(Math.min(100, v));
  }
  return a;
}
function render(s, view) {
  var box = s.querySelector('#cg-pbars'), lg = s.querySelector('#cg-lg');
  var vals = series(view);
  if (box.children.length !== N) {
    box.innerHTML = '';
    for (var i = 0; i < N; i++) box.appendChild(document.createElement('i'));
  }
  var stk = view === 2;
  box.classList.toggle('stk', stk);
  lg.classList.toggle('on', stk);
  var kids = box.children;
  for (var j = 0; j < N; j++) {
    var k = kids[j];
    if (stk) {
      if (!k.firstChild) k.innerHTML = '<b class="in"></b><b class="wr"></b><b class="rd"></b>';
      k.style.height = vals[j] + '%';
      k.children[0].style.height = '8%'; k.children[1].style.height = '6%'; k.children[2].style.height = '86%';
    } else { k.innerHTML = ''; k.style.height = vals[j] + '%'; }
  }
  [].forEach.call(s.querySelectorAll('.cg-latest, .cg-recent'), function (e) { e.style.visibility = view === 0 ? 'visible' : 'hidden'; });
  s.querySelector('#cg-view').textContent = VIEWS[view];
  [].forEach.call(s.querySelectorAll('.cg-key[data-v]'), function (e) { e.classList.toggle('on', +e.dataset.v === view); });
}
PiDeck.onEnter('cache-graph-6', function (s) {
  var typed = s.querySelector('#cg-typed'), out = s.querySelector('#cg-out'), box = s.querySelector('#cg-pbars');
  var full = '/cache graph';
  box.innerHTML = '';
  if (still()) { typed.textContent = full; out.classList.add('on'); render(s, 0); return; }
  typed.textContent = ''; out.classList.remove('on');
  var i = 0;
  later(function type() {
    typed.textContent = full.slice(0, ++i);
    if (i < full.length) later(type, 70); else later(show, 350);
  }, 600);
  function show() {
    out.classList.add('on');
    box.innerHTML = '';
    for (var n = 0; n < N; n++) { var b = document.createElement('i'); b.style.height = '0%'; box.appendChild(b); }
    later(function () { render(s, 0); }, 60);
    var v = 0;
    var iv = setInterval(function () { v = (v + 1) % 3; render(s, v); }, 3200);
    timers.push(iv);
  }
}, function () { clearT(); });

})();
/* ===== context-decisions ===== */
;(function(){
var still = function () { return document.documentElement.classList.contains("pi-still"); };
var timers = [];
var clear = function () { timers.forEach(function (t) { clearTimeout(t); cancelAnimationFrame(t); }); timers = []; };

function countTo(el, target, dec, dur, delay) {
  var fmt = function (v) { return dec ? v.toFixed(dec) : String(Math.round(v)); };
  if (still()) { el.textContent = fmt(target); return; }
  el.textContent = fmt(0);
  timers.push(setTimeout(function () {
    var t0 = performance.now();
    (function step(now) {
      var p = Math.min(1, (now - t0) / dur);
      el.textContent = fmt(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) timers.push(requestAnimationFrame(step));
    })(t0);
  }, delay));
}

// slide 2: counter climbs to 40, then the verdict lands
PiDeck.onEnter("context-decisions-2", function (s) {
  clear();
  var tiles = s.querySelector("#cd-tiles"), verdict = s.querySelector("#cd-verdict");
  tiles.classList.remove("judged"); verdict.classList.remove("show");
  var n = s.querySelector("#cd-count-n");
  if (still()) {
    n.textContent = "40"; tiles.classList.add("judged"); verdict.classList.add("show"); return;
  }
  countTo(n, 40, 0, 2000, 300);
  timers.push(setTimeout(function () { tiles.classList.add("judged"); }, 2900));
  timers.push(setTimeout(function () { verdict.classList.add("show"); }, 3300));
}, function (s) {
  clear();
  s.querySelector("#cd-tiles").classList.remove("judged");
  s.querySelector("#cd-verdict").classList.remove("show");
});

// slide 8: numbers count up
PiDeck.onEnter("context-decisions-8", function (s) {
  clear();
  s.querySelectorAll("[data-count]").forEach(function (el, i) {
    countTo(el, parseFloat(el.dataset.count), parseInt(el.dataset.dec || "0", 10), 1100, 400 + i * 150);
  });
}, clear);

})();
/* ===== checklist ===== */
;(function(){
var timers = [];
function later(ms, fn) { timers.push(setTimeout(fn, ms)); }
function clear() { timers.forEach(clearTimeout); timers = []; }
var still = function () { return document.documentElement.classList.contains("pi-still"); };

/* slide 5: blocked -> unblocked walk-through */
function setNode(sec, n, state, label) {
  var node = sec.querySelector('.cl-node[data-n="' + n + '"]');
  var bx = node.querySelector(".cl-bx");
  var pill = node.querySelector(".cl-pill");
  var ck = bx.querySelector("svg");
  if (!ck) { bx.innerHTML = '<svg viewBox="0 0 6 6"><g fill="#161d27"><rect x="4" y="0" width="1" height="1"/><rect x="3" y="1" width="2" height="1"/><rect x="0" y="2" width="1" height="1"/><rect x="2" y="2" width="2" height="1"/><rect x="0" y="3" width="3" height="1"/><rect x="1" y="4" width="1" height="1"/></g></svg>'; }
  bx.className = "cl-bx " + state;
  pill.className = "cl-pill " + state;
  pill.textContent = label;
}
function showStep(sec, n) {
  sec.querySelectorAll(".cl-l").forEach(function (l) {
    if (+l.getAttribute("data-s") <= n) l.classList.add("on"); else l.classList.remove("on");
  });
}
function howReset(sec) {
  clear();
  setNode(sec, "m2x", "ongoing", "ongoing");
  setNode(sec, "p9z", "blocked", "blocked");
  sec.querySelectorAll(".cl-node").forEach(function (n) { n.classList.remove("shake", "lit"); });
  sec.querySelectorAll(".cl-edge").forEach(function (e) { e.classList.remove("flow"); });
  showStep(sec, 0);
}
function howFinal(sec) {
  setNode(sec, "m2x", "done", "done");
  setNode(sec, "p9z", "ongoing", "ongoing");
  showStep(sec, 3);
}
PiDeck.onEnter("checklist-5", function (sec) {
  howReset(sec);
  if (PiDeck.isStill()) { howFinal(sec); return; }
  var p9z = sec.querySelector('.cl-node[data-n="p9z"]');
  later(1500, function () { showStep(sec, 1); p9z.classList.add("shake"); });
  later(2000, function () { p9z.classList.remove("shake"); });
  later(3700, function () { showStep(sec, 2); setNode(sec, "m2x", "done", "done"); sec.querySelector(".cl-edge.e2").classList.add("flow"); });
  later(4700, function () { setNode(sec, "p9z", "planned", "ready"); });
  later(5300, function () { showStep(sec, 3); setNode(sec, "p9z", "ongoing", "ongoing"); p9z.classList.add("lit"); });
}, function (sec) { howReset(sec); });

/* slide 7: counters */
PiDeck.onEnter("checklist-7", function (sec) {
  var els = sec.querySelectorAll("[data-count]");
  els.forEach(function (el) {
    var to = +el.getAttribute("data-count");
    if (PiDeck.isStill()) { el.textContent = to; return; }
    el.textContent = "0";
    var t0 = null, delay = 600;
    function step(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min(1, Math.max(0, (ts - t0 - delay) / 900));
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) timers.push(requestAnimationFrame(step));
    }
    timers.push(requestAnimationFrame(step));
  });
}, function (sec) { clear(); sec.querySelectorAll("[data-count]").forEach(function (el) { el.textContent = el.getAttribute("data-count"); }); });

})();
/* ===== subagent-manager ===== */
;(function(){
PiDeck.onEnter("subagent-manager-8", function (el) {
  var nums = el.querySelectorAll(".sm-num");
  nums.forEach(function (n) {
    var to = +n.getAttribute("data-to");
    if (document.documentElement.classList.contains("pi-still")) { n.textContent = to; return; }
    n.textContent = "0";
    var t0 = performance.now() + 400, dur = 1100;
    (function f(t) {
      var p = Math.max(0, Math.min(1, (t - t0) / dur));
      n.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1 && el.classList.contains("present")) requestAnimationFrame(f);
      else n.textContent = to;
    })(performance.now());
  });
}, function () {});
PiDeck.onEnter("subagent-manager-2", function (el) {
  var c = el.querySelector(".sm-tick");
  if (document.documentElement.classList.contains("pi-still")) { c.textContent = "04:40"; return; }
  var s0 = performance.now();
  (function f(t) {
    var s = Math.floor((t - s0) / 1000 * 70);
    c.textContent = ("0" + Math.floor(s / 60)).slice(-2) + ":" + ("0" + (s % 60)).slice(-2);
    if (el.classList.contains("present") && s < 280) requestAnimationFrame(f);
  })(s0);
}, function () {});

})();
/* ===== background-monitor ===== */
;(function(){
var ID = "background-monitor-";
var timers = [];
function clearAll() { timers.forEach(function (t) { clearTimeout(t); clearInterval(t); }); timers = []; }
function still() { return document.documentElement.classList.contains("pi-still"); }
function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

/* counters */
function counters(sec) {
  var els = sec.querySelectorAll(".bm-num");
  Array.prototype.forEach.call(els, function (el) {
    var to = +el.getAttribute("data-to");
    if (still()) { el.textContent = to; return; }
    var start = null, dur = 1100, delay = 450;
    el.textContent = 0;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min(1, Math.max(0, (ts - start - delay) / dur));
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e);
      if (p < 1) timers.push(requestAnimationFrame(step));
    }
    timers.push(requestAnimationFrame(step));
  });
}
PiDeck.onEnter(ID + "7", counters, clearAll);
PiDeck.onEnter(ID + "8", counters, clearAll);

/* problem clock */
PiDeck.onEnter(ID + "2", function (sec) {
  var c = sec.querySelector(".bm-clock");
  if (still()) { c.textContent = "03:42"; return; }
  var t0 = performance.now();
  c.textContent = "00:00";
  timers.push(setInterval(function () {
    var s = Math.floor((performance.now() - t0) / 1000 * 22);
    c.textContent = ("0" + Math.floor(s / 60)).slice(-2) + ":" + ("0" + (s % 60)).slice(-2);
  }, 100));
}, clearAll);

/* typing session */
PiDeck.onEnter(ID + "6", function (sec) {
  var lines = Array.prototype.slice.call(sec.querySelectorAll(".bm-ln"));
  if (still()) {
    lines.forEach(function (l) { l.classList.remove("js-hide"); });
    return;
  }
  lines.forEach(function (l) {
    l.classList.add("js-hide");
    var t = l.querySelector(".bm-t");
    if (t) t.textContent = "";
  });
  var at = 700;
  lines.forEach(function (l, i) {
    var t = l.querySelector(".bm-t");
    (function (l, t, when) {
      later(function () {
        l.classList.remove("js-hide");
        if (!t) return;
        var full = t.getAttribute("data-t"), n = 0;
        timers.push(setInterval(function () {
          n += 2;
          t.textContent = full.slice(0, n);
          if (n >= full.length) { t.textContent = full; }
        }, 24));
      }, when);
    })(l, t, at);
    at += t ? Math.ceil(t.getAttribute("data-t").length / 2) * 24 + 450 : (l.classList.contains("bm-alert") ? 900 : 650);
  });
}, function (sec) {
  clearAll();
});

})();
/* ===== gh-footer ===== */
;(function(){
var still = function () { return document.documentElement.classList.contains('pi-still'); };

// slide 2: tab-switch counter
(function () {
  var timer;
  PiDeck.onEnter('gh-footer-2', function (el) {
    var n = el.querySelector('#ghf-switches');
    if (!n) return;
    clearInterval(timer);
    if (still()) { n.textContent = '14'; return; }
    var v = 0; n.textContent = '0';
    setTimeout(function () {
      timer = setInterval(function () {
        v++; n.textContent = String(v);
        if (v >= 14) clearInterval(timer);
      }, 190);
    }, 700);
  }, function () { clearInterval(timer); });
})();

// slide 4: cycling PR states
(function () {
  var timer, SETS = [
    { n: 41208, p: 10, r: 0, f: 0 },
    { n: 41209, p: 3, r: 1, f: 0 },
    { n: 41210, p: 0, r: 2, f: 1 }
  ];
  function apply(el, i, bump) {
    var s = SETS[i], strip = el.querySelector('#ghf-strip');
    strip.querySelector('.ghf-num').textContent = '#' + s.n;
    ['p', 'r', 'f'].forEach(function (k) {
      var c = strip.querySelector('[data-k="' + k + '"]'), em = c.querySelector('em');
      c.classList.toggle('on', s[k] > 0);
      if (s[k] > 0) {
        em.textContent = String(s[k]);
        if (bump) { em.classList.remove('bump'); void em.offsetWidth; em.classList.add('bump'); }
      }
    });
    el.querySelector('#ghf-raw').innerHTML =
      '<span class="pi-dim">passed</span> <b class="' + (s.p ? 'g' : 'z') + '">' + s.p + (s.p ? '' : ' → hidden') + '</b> ' +
      '<span class="pi-dim">running</span> <b class="' + (s.r ? 'o' : 'z') + '">' + s.r + (s.r ? '' : ' → hidden') + '</b> ' +
      '<span class="pi-dim">failed</span> <b class="' + (s.f ? 'r' : 'z') + '">' + s.f + (s.f ? '' : ' → hidden') + '</b>';
  }
  PiDeck.onEnter('gh-footer-4', function (el) {
    clearInterval(timer);
    if (still()) { apply(el, 1, false); return; }
    var i = 1; apply(el, 1, false);
    timer = setInterval(function () { i = (i + 1) % SETS.length; apply(el, i, true); }, 2600);
  }, function () { clearInterval(timer); });
})();

})();