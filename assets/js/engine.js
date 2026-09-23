/* ============================================================
   BRUK GETNET — scroll engine
   One rAF loop. Reads layout once per resize, never mid-frame.
   Writes only transform / opacity / clip-path / custom properties.
   ============================================================ */

window.BG = (function () {
  'use strict';

  var docEl = document.documentElement;
  var reduced = docEl.classList.contains('rm');

  var tracks = [];       // scroll-linked timelines
  var stops = [];        // colour anchors
  var raf = 0;
  var needsMeasure = true;
  var vh = window.innerHeight;
  var vw = window.innerWidth;
  var scrollY = window.scrollY || 0;
  var frameJobs = [];    // things that want a tick regardless of scroll (lerps)

  /* ── math ───────────────────────────────────────────────────────────── */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }

  /* Normalize p inside [a,b] → 0..1, clamped. The backbone of every scene. */
  function span(p, a, b) { return clamp01((p - a) / (b - a)); }

  var ease = {
    linear: function (t) { return t; },
    out: function (t) { return 1 - Math.pow(1 - t, 3); },
    outQuint: function (t) { return 1 - Math.pow(1 - t, 5); },
    in: function (t) { return t * t * t; },
    io: function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; },
    /* 0 → 1 → 0, for content that enters and leaves */
    pulse: function (t) { return Math.sin(Math.PI * clamp01(t)); }
  };

  /* ── colour ─────────────────────────────────────────────────────────── */
  function hexToRgb(hex) {
    var h = hex.trim().replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rgbStr(c) {
    return 'rgb(' + Math.round(c[0]) + ' ' + Math.round(c[1]) + ' ' + Math.round(c[2]) + ')';
  }
  function mixRgb(a, b, t) {
    // interpolate in a gamma-ish space so dark→light never washes through grey mud
    return [
      Math.sqrt(lerp(a[0] * a[0], b[0] * b[0], t)),
      Math.sqrt(lerp(a[1] * a[1], b[1] * b[1], t)),
      Math.sqrt(lerp(a[2] * a[2], b[2] * b[2], t))
    ];
  }
  function luma(c) { return (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255; }

  var ACCENT_DARK = hexToRgb('#DFB571');   // brass on night
  var ACCENT_LIGHT = hexToRgb('#8A6524');  // brass on daylight

  /* ── registration ───────────────────────────────────────────────────── */
  /*  add({ el, start, end, update })
   *  start/end are functions of (rect, vh) returning document offsets, or
   *  shorthand strings: 'top', 'bottom', 'enter', 'exit'.
   */
  function add(cfg) {
    if (reduced) return;
    if (!cfg.el) return;
    tracks.push({
      el: cfg.el,
      from: cfg.from || 'enter',
      to: cfg.to || 'exit',
      update: cfg.update,
      a: 0, b: 1, last: -1
    });
    needsMeasure = true;
    request();
  }

  function onFrame(fn) { frameJobs.push(fn); request(); }

  function anchor(kind, rect, top, h) {
    switch (kind) {
      case 'top': return top;                     // element top hits viewport top
      case 'enter': return top - vh;              // element top hits viewport bottom
      case 'center': return top - vh * 0.5;
      case 'bottom': return top + h - vh;         // element bottom hits viewport bottom
      case 'exit': return top + h;                // element bottom hits viewport top
      case 'pin': return top + h - vh;            // end of a sticky stage's travel
      default: return top;
    }
  }

  function measure() {
    vh = window.innerHeight;
    vw = window.innerWidth;
    var pageY = window.scrollY || 0;
    var i, t;

    for (i = 0; i < tracks.length; i++) {
      t = tracks[i];
      var r = t.el.getBoundingClientRect();
      var top = r.top + pageY;
      t.a = anchor(t.from, r, top, r.height);
      t.b = anchor(t.to, r, top, r.height);
      if (t.b - t.a < 1) t.b = t.a + 1;
      t.last = -1;
    }

    // colour stops: every [data-scene] plus inline [data-bg] markers
    stops.length = 0;
    var nodes = document.querySelectorAll('[data-bg]');
    for (i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      var nr = n.getBoundingClientRect();
      stops.push({
        y: nr.top + pageY,
        bg: hexToRgb(n.getAttribute('data-bg')),
        ink: hexToRgb(n.getAttribute('data-ink') || '#F4F3F1')
      });
    }
    stops.sort(function (p, q) { return p.y - q.y; });
    needsMeasure = false;
  }

  /* ── colour application ─────────────────────────────────────────────── */
  var lastBg = '';
  function paint(y) {
    if (!stops.length) return;
    var fade = Math.min(vh * 0.62, 620);
    var k = 0;
    for (var i = 0; i < stops.length; i++) {
      if (y >= stops[i].y - fade) k = i; else break;
    }
    var cur = stops[k];
    var prev = stops[k - 1] || cur;
    var gap = k > 0 ? Math.max(120, Math.min(fade, cur.y - prev.y)) : fade;
    var p = k > 0 ? ease.io(clamp01((y - (cur.y - gap)) / gap)) : 1;

    var bg = mixRgb(prev.bg, cur.bg, p);
    var ink = mixRgb(prev.ink, cur.ink, p);
    var tone = clamp01(luma(bg) * 1.25);
    var accent = mixRgb(ACCENT_DARK, ACCENT_LIGHT, tone);

    var key = bg[0] + '|' + ink[0] + '|' + tone;
    if (key === lastBg) return;
    lastBg = key;

    var s = docEl.style;
    s.setProperty('--bg', rgbStr(bg));
    s.setProperty('--ink', rgbStr(ink));
    s.setProperty('--accent', rgbStr(accent));
    s.setProperty('--tone', tone.toFixed(3));
    docEl.classList.toggle('is-light', tone > 0.5);
  }

  /* ── loop ───────────────────────────────────────────────────────────── */
  function tick() {
    raf = 0;
    if (needsMeasure) measure();
    scrollY = window.scrollY || 0;

    paint(scrollY);

    for (var i = 0; i < tracks.length; i++) {
      var t = tracks[i];
      var p = clamp01((scrollY - t.a) / (t.b - t.a));
      // skip untouched tracks, but always run the frame either side of the edges
      if (p === t.last) continue;
      t.last = p;
      t.update(p, t.el);
    }

    for (var j = 0; j < frameJobs.length; j++) frameJobs[j](scrollY, vh);

    if (frameJobs.length) request();
  }

  function request() { if (!raf) raf = requestAnimationFrame(tick); }

  /* ── lifecycle ──────────────────────────────────────────────────────── */
  var resizeTimer = 0;
  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      needsMeasure = true;
      request();
    }, 120);
  }

  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', onResize);
  window.addEventListener('load', function () { needsMeasure = true; request(); });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { needsMeasure = true; request(); });
  }

  /* ── helpers shared by scene modules ────────────────────────────────── */

  /* Split text into per-character spans without losing the accessible string. */
  function splitChars(el) {
    if (el.dataset.splitDone) return el.querySelectorAll('.ch');
    var text = el.textContent;
    el.setAttribute('aria-label', text);
    el.textContent = '';
    for (var i = 0; i < text.length; i++) {
      var s = document.createElement('span');
      s.className = 'ch' + (text[i] === ' ' ? ' ch--space' : '');
      s.setAttribute('aria-hidden', 'true');
      s.textContent = text[i] === ' ' ? '\u00A0' : text[i];
      el.appendChild(s);
    }
    el.dataset.splitDone = '1';
    return el.querySelectorAll('.ch');
  }

  /* Wrap each child line in a masked track so it can rise into place. */
  function splitLines(el) {
    if (el.dataset.linesDone) return el.querySelectorAll('.ln > i');
    var parts = [];
    var kids = el.children.length ? Array.prototype.slice.call(el.children) : null;
    if (kids && kids.length) {
      kids.forEach(function (k) { parts.push(k.innerHTML); });
    } else {
      parts = el.innerHTML.split(/<br\s*\/?>/i);
    }
    el.innerHTML = parts.map(function (p) {
      return '<span class="ln"><i>' + p + '</i></span>';
    }).join('');
    el.dataset.linesDone = '1';
    return el.querySelectorAll('.ln > i');
  }

  var fmt = {
    int: function (v) { return Math.round(v).toLocaleString('en-US'); },
    dec1: function (v) { return v.toFixed(1); }
  };

  /* Numbers that answer to scroll position rather than to a timer. */
  function counters(root, progress, curve) {
    var list = root.__counters;
    if (!list) {
      list = root.__counters = Array.prototype.map.call(
        root.querySelectorAll('[data-count]'),
        function (n) {
          return {
            n: n,
            from: parseFloat(n.dataset.from),
            to: parseFloat(n.dataset.to),
            f: fmt[n.dataset.format] || fmt.int,
            last: null
          };
        }
      );
    }
    var t = (curve || ease.outQuint)(clamp01(progress));
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      var s = c.f(lerp(c.from, c.to, t));
      if (s !== c.last) { c.last = s; c.n.textContent = s; }
    }
  }

  function inView(el, cb, margin) {
    if (!('IntersectionObserver' in window)) { cb(true); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { cb(true); io.disconnect(); }
      });
    }, { rootMargin: margin || '0px 0px -12% 0px', threshold: 0.08 });
    io.observe(el);
    return io;
  }

  function q(sel, root) { return (root || document).querySelector(sel); }
  function qa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function track(name) { return q('[data-track="' + name + '"]'); }

  return {
    add: add, onFrame: onFrame, request: request,
    span: span, clamp: clamp, clamp01: clamp01, lerp: lerp, ease: ease,
    splitChars: splitChars, splitLines: splitLines, counters: counters,
    inView: inView, q: q, qa: qa, track: track,
    reduced: reduced,
    get vh() { return vh; },
    get vw() { return vw; },
    get isMobile() { return vw < 861; },
    remeasure: function () { needsMeasure = true; request(); }
  };
})();
