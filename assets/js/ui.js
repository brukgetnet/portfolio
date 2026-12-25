/* ============================================================
   BRUK GETNET — chrome
   Navigation · progress · locator · cursor · experience · reveals
   ============================================================ */

(function () {
  'use strict';
  var BG = window.BG;
  if (!BG) return;
  var q = BG.q, qa = BG.qa, clamp01 = BG.clamp01, lerp = BG.lerp;

  /* ── line reveals for headings that read as blocks ─────────────────── */
  qa('[data-reveal-lines]').forEach(function (el) {
    var lines = BG.splitLines(el);
    if (BG.reduced) return;
    BG.inView(el, function () {
      lines.forEach(function (l, i) {
        l.style.transition = 'transform 1s cubic-bezier(.22,1,.36,1) ' + (i * 0.075) + 's';
        l.style.transform = 'none';
      });
    });
  });

  /* ── progress + locator + active nav link, one read per frame ───────── */
  (function orientation() {
    var bar = q('[data-progress]');
    var num = q('[data-locator-num]');
    var label = q('[data-locator-label]');
    var rule = q('[data-locator-rule]');
    var scenes = qa('[data-scene]');
    var links = qa('[data-nav]');
    var nav = q('#nav');

    var bounds = [];
    function measure() {
      var y = window.scrollY || 0;
      bounds = scenes.map(function (s) {
        var r = s.getBoundingClientRect();
        return { el: s, top: r.top + y, h: r.height, id: s.id };
      });
    }
    measure();
    window.addEventListener('resize', function () { setTimeout(measure, 160); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    /* opening a role changes the height of the page: re-read every position */
    if ('ResizeObserver' in window) {
      new ResizeObserver(function () { measure(); BG.remeasure(); }).observe(q('#top'));
    }

    var lastScene = -1;
    var lastLink = null;

    BG.onFrame(function (y, vh) {
      var max = document.documentElement.scrollHeight - vh;
      var p = max > 0 ? clamp01(y / max) : 0;
      if (bar) bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';

      var mid = y + vh * 0.42;
      var idx = 0;
      for (var i = 0; i < bounds.length; i++) if (mid >= bounds[i].top) idx = i;

      if (idx !== lastScene) {
        lastScene = idx;
        var s = bounds[idx].el;
        if (num) num.textContent = s.getAttribute('data-locator-num') || '';
        if (label) label.textContent = s.getAttribute('data-locator') || '';

        /* nav follows the story: the closest section id above us wins */
        var id = null;
        for (var b = idx; b >= 0; b--) { if (bounds[b].id) { id = bounds[b].id; break; } }
        var match = null;
        links.forEach(function (a) {
          var on = id && a.getAttribute('href') === '#' + id;
          if (on) match = a;
          a.setAttribute('aria-current', on ? 'true' : 'false');
        });
        lastLink = match;
      }

      if (rule) {
        var sc = bounds[idx];
        var local = sc.h > 0 ? clamp01((y + vh * 0.42 - sc.top) / sc.h) : 0;
        rule.style.transform = 'scaleX(' + local.toFixed(3) + ')';
      }

      if (nav) nav.classList.toggle('is-stuck', y > vh * 0.55);
    });
  })();

  /* ── mobile menu ───────────────────────────────────────────────────── */
  (function menu() {
    var btn = q('.nav__toggle');
    var panel = q('#menu');
    if (!btn || !panel) return;
    var open = false;

    function set(state) {
      open = state;
      btn.setAttribute('aria-expanded', state ? 'true' : 'false');
      if (state) {
        panel.hidden = false;
        requestAnimationFrame(function () { panel.classList.add('is-open'); });
        document.body.style.overflow = 'hidden';
      } else {
        panel.classList.remove('is-open');
        document.body.style.overflow = '';
        setTimeout(function () { if (!open) panel.hidden = true; }, 420);
      }
    }
    btn.addEventListener('click', function () { set(!open); });
    panel.addEventListener('click', function (e) { if (e.target.tagName === 'A') set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open) { set(false); btn.focus(); } });
  })();

  /* ── experience: timeline fill, and one control for every role ──────── */
  (function experience() {
    var list = q('[data-roles]');
    var all = q('[data-roles-all]');
    if (!list) return;

    BG.inView(list, function () { list.classList.add('is-in'); });

    var roles = qa('details', list);
    function allOpen() { return roles.every(function (d) { return d.open; }); }
    function label() { all.textContent = allOpen() ? 'Collapse all' : 'Expand all'; }
    all.hidden = false;
    all.addEventListener('click', function () {
      var open = !allOpen();
      roles.forEach(function (d) { d.open = open; });
    });
    roles.forEach(function (d) { d.addEventListener('toggle', label); });
  })();

  /* ── cursor: a hairline ring that reacts to intent, never leads ─────── */
  (function cursor() {
    if (BG.reduced || !document.documentElement.classList.contains('fine')) return;
    var dot = q('[data-cursor]');
    if (!dot) return;
    var label = q('[data-cursor-label]', dot);
    var x = window.innerWidth / 2, y = window.innerHeight / 2, cx = x, cy = y;
    var active = false;

    window.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX; y = e.clientY;
      if (!active) { active = true; cx = x; cy = y; dot.classList.add('is-on'); }

      var t = e.target.closest('a, button, summary, [data-magnetic], [data-cursor-label]');
      var text = t && t.getAttribute('data-cursor-label');
      dot.classList.toggle('is-link', !!t && !text);
      dot.classList.toggle('is-label', !!text);
      if (text && label.textContent !== text) label.textContent = text;
    }, { passive: true });

    document.addEventListener('pointerleave', function () { dot.classList.remove('is-on'); active = false; });

    BG.onFrame(function () {
      cx = lerp(cx, x, 0.22);
      cy = lerp(cy, y, 0.22);
      dot.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
    });
  })();

  /* ── magnetic pull, only on the few elements that ask for it ───────── */
  (function magnetic() {
    if (BG.reduced || !document.documentElement.classList.contains('fine')) return;
    qa('[data-magnetic]').forEach(function (el) {
      var raf = 0, tx = 0, ty = 0;
      function move(e) {
        var r = el.getBoundingClientRect();
        tx = ((e.clientX - (r.left + r.width / 2)) / r.width) * 10;
        ty = ((e.clientY - (r.top + r.height / 2)) / r.height) * 7;
        if (!raf) raf = requestAnimationFrame(apply);
      }
      function apply() {
        raf = 0;
        el.style.transform = 'translate3d(' + tx.toFixed(2) + 'px,' + ty.toFixed(2) + 'px,0)';
      }
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerleave', function () {
        tx = ty = 0;
        el.style.transition = 'transform .5s cubic-bezier(.22,1,.36,1)';
        el.style.transform = 'none';
        setTimeout(function () { el.style.transition = ''; }, 520);
      });
      el.addEventListener('pointerenter', function () { el.style.transition = ''; });
    });
  })();

  /* ── in-page links: respect reduced motion, keep focus correct ──────── */
  qa('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href').slice(1);
      var target = id && document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: BG.reduced ? 'auto' : 'smooth', block: 'start' });
      target.setAttribute('tabindex', '-1');
      setTimeout(function () { target.focus({ preventScroll: true }); }, BG.reduced ? 0 : 700);
      history.replaceState(null, '', '#' + id);
    });
  });

  /* keep measurements honest once everything has settled */
  window.addEventListener('load', function () { setTimeout(BG.remeasure, 200); });
})();
