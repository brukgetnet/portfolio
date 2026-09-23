/* ============================================================
   BRUK GETNET — scenes, act two
   Revelo · AfterQuery · Projects · About · Closing
   ============================================================ */

(function () {
  'use strict';
  var BG = window.BG;
  if (!BG) return;

  var span = BG.span, lerp = BG.lerp, ease = BG.ease, clamp01 = BG.clamp01;
  var q = BG.q, qa = BG.qa;

  /* ══════════════ 08 · REVELO · evaluation ══════════════ */
  (function evaluation() {
    var el = BG.track('eval');
    if (!el || BG.reduced) return;

    var cands = qa('[data-cand]', el).map(function (c) {
      return {
        el: c,
        bars: qa('[data-stream] i', c),
        score: q('[data-cand-score]', c)
      };
    });
    var rubric = q('.rubric', el);
    var fills = qa('[data-rubric-fill]', el);
    var verdict = q('[data-verdict]', el);

    /* rubric weights shown here are illustrative structure, not real scores */
    var WEIGHTS = [0.82, 0.55, 0.9, 0.42];
    var FINAL = [3.4, 4.1];

    BG.add({
      el: el, from: 'enter', to: 'pin',
      update: function (p) {
        /* responses stream in */
        cands.forEach(function (c, ci) {
          var open = span(p, 0.06 + ci * 0.05, 0.42 + ci * 0.05);
          for (var i = 0; i < c.bars.length; i++) {
            var t = ease.out(clamp01((open - i * 0.07) / 0.5));
            c.bars[i].style.transform = 'scaleX(' + t.toFixed(3) + ')';
          }
          var scored = span(p, 0.5, 0.76);
          c.score.textContent = scored > 0.01 ? lerp(0, FINAL[ci], ease.out(scored)).toFixed(1) : '—';
          c.el.classList.toggle('is-chosen', p > 0.8 && ci === 1);
          c.el.style.transform = 'translate3d(0,' + (ci === 1 ? -span(p, 0.8, 0.94) * 10 : 0).toFixed(1) + 'px,0)';
        });

        /* rubric criteria fill as the review proceeds */
        var rIn = ease.out(span(p, 0.3, 0.5));
        rubric.style.opacity = rIn.toFixed(3);
        rubric.style.transform = 'translate3d(0,' + lerp(3, 0, rIn).toFixed(2) + 'vh,0)';
        for (var f = 0; f < fills.length; f++) {
          var t2 = ease.io(clamp01((span(p, 0.42, 0.78) - f * 0.09) / 0.6));
          fills[f].style.transform = 'scaleX(' + (WEIGHTS[f] * t2).toFixed(3) + ')';
        }

        verdict.classList.toggle('is-on', p > 0.84);
      }
    });
  })();

  (function narrative() {
    var cols = qa('[data-narr]');
    if (!cols.length || BG.reduced) return;
    cols.forEach(function (c, i) {
      c.style.opacity = 0;
      c.style.transform = 'translate3d(0,26px,0)';
      BG.inView(c, function () {
        c.style.transition = 'opacity .9s cubic-bezier(.22,1,.36,1) ' + (i * 0.08) + 's, transform .9s cubic-bezier(.22,1,.36,1) ' + (i * 0.08) + 's';
        c.style.opacity = 1;
        c.style.transform = 'none';
      });
    });
  })();

  /* ══════════════ 09 · AFTERQUERY ══════════════ */
  (function afterquery() {
    var el = BG.track('aq');
    if (!el || BG.reduced) return;

    var steps = qa('[data-aq-step]', el);
    var panel = q('[data-aq-panel]', el);
    var title = q('[data-aq-panel-title]', el);
    var dims = qa('[data-aq-dim] i', el);
    var TITLES = ['Prompt design', 'Reference answer', 'Rubric', 'Response review', 'Failure pattern'];
    var lastTitle = -1;

    BG.add({
      el: el, from: 'enter', to: 'pin',
      update: function (p) {
        var cursor = span(p, 0.08, 0.9) * (steps.length - 0.2);
        for (var i = 0; i < steps.length; i++) {
          var d = cursor - i;
          var on = d > -0.4 && d < 1.2;
          steps[i].style.opacity = lerp(0.22, 1, clamp01(d > 1 ? 0.7 : ease.out(clamp01(d + 0.4)))).toFixed(3);
          steps[i].classList.toggle('is-active', on && Math.abs(d - 0.3) < 0.6);
        }

        var pIn = ease.out(span(p, 0.14, 0.38));
        panel.style.opacity = pIn.toFixed(3);
        panel.style.transform = 'translate3d(0,' + lerp(3.4, 0, pIn).toFixed(2) + 'vh,0)';

        for (var d2 = 0; d2 < dims.length; d2++) {
          var t = ease.io(clamp01((span(p, 0.45, 0.92) - d2 * 0.08) / 0.62));
          dims[d2].style.transform = 'scaleX(' + t.toFixed(3) + ')';
        }

        var ti = Math.min(TITLES.length - 1, Math.floor(cursor));
        if (ti !== lastTitle && ti >= 0) { lastTitle = ti; title.textContent = TITLES[ti]; }
      }
    });
  })();

  /* ══════════════ 10 · PROJECT 01 · debugging pipeline ══════════════ */
  (function pipe() {
    var el = BG.track('pipe');
    if (!el || BG.reduced) return;

    var steps = qa('[data-pipe-step]', el);
    var out = q('[data-pipe-out]', el);

    BG.add({
      el: el, from: 'enter', to: 'pin',
      update: function (p) {
        var cursor = span(p, 0.06, 0.74) * steps.length;
        for (var i = 0; i < steps.length; i++) {
          var t = clamp01(cursor - i);
          steps[i].style.opacity = lerp(0.2, 1, ease.out(t)).toFixed(3);
          steps[i].style.transform = 'translate3d(' + lerp(18, 0, ease.out(t)).toFixed(1) + 'px,0,0)';
          steps[i].classList.toggle('is-on', t > 0.25);
        }
        var oIn = ease.outQuint(span(p, 0.6, 0.9));
        out.style.opacity = oIn.toFixed(3);
        out.style.transform = 'translate3d(0,' + lerp(4, 0, oIn).toFixed(2) + 'vh,0)';
        BG.counters(out, span(p, 0.62, 0.95), ease.out);
      }
    });
  })();

  /* ══════════════ 11 · PROJECT 02 · scanner ══════════════ */
  (function scan() {
    var el = BG.track('scan');
    if (!el || BG.reduced) return;

    var feed = q('[data-scan-feed]', el);
    var sweep = q('[data-scan-sweep]', el);
    var classes = qa('[data-scan-class]', el);
    var meter = q('.scan__meter', el);

    /* illustrative endpoint list — deterministic, never presented as real findings */
    var PATHS = ['/api/v1/session', '/api/v1/users/:id', '/checkout/confirm', '/search?q=',
      '/admin/reports', '/api/v1/orders', '/auth/callback', '/profile/settings',
      '/api/v1/cart/items', '/media/upload', '/api/v2/pricing', '/webhooks/receive'];
    var VERDICTS = ['clean', 'clean', 'clean', 'clean', 'flagged', 'clean', 'clean', 'flagged'];
    var ROWS = 46;
    var html = '';
    for (var i = 0; i < ROWS; i++) {
      var n = String(i + 1).padStart(4, '0');
      var v = VERDICTS[i % VERDICTS.length];
      html += '<li><span>EP ' + n + '</span><b>' + PATHS[i % PATHS.length] + '</b>' +
        (v === 'flagged' ? '<u>flagged</u>' : '<span>clean</span>') + '</li>';
    }
    feed.innerHTML = html;

    var travel = 0;
    function measure() { travel = Math.max(0, feed.scrollHeight - feed.parentElement.clientHeight); }
    measure();
    window.addEventListener('resize', function () { setTimeout(measure, 160); });

    BG.add({
      el: el, from: 'enter', to: 'pin',
      update: function (p) {
        var run = span(p, 0.08, 0.92);
        feed.style.transform = 'translate3d(0,' + (-travel * ease.linear(run)).toFixed(1) + 'px,0)';
        sweep.style.transform = 'translate3d(0,' + (18 + Math.sin(run * Math.PI * 3) * 26 + run * 42) + '%,0)';
        BG.counters(el, span(p, 0.1, 0.8), ease.out);
        meter.style.opacity = ease.out(span(p, 0.04, 0.2)).toFixed(3);

        for (var c = 0; c < classes.length; c++) {
          var t = ease.io(clamp01((span(p, 0.25, 0.85) - c * 0.12) / 0.55));
          q('i', classes[c]).style.transform = 'scaleX(' + t.toFixed(3) + ')';
          classes[c].classList.toggle('is-on', t > 0.6);
        }
      }
    });
  })();

  /* ══════════════ 12 · PROJECT 03 · streaming chart ══════════════ */
  (function tick() {
    var el = BG.track('tick');
    if (!el || BG.reduced) return;

    var line = q('[data-tick-line]', el);
    var area = q('[data-tick-area]', el);
    var cursor = q('[data-tick-cursor]', el);
    var side = q('.tick__side', el);
    var W = 900, H = 340;

    /* a deterministic series: illustrative motion, identical on every visit */
    var pts = [], seed = 7;
    function rnd() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
    var v = 190;
    for (var i = 0; i <= 120; i++) {
      v += (rnd() - 0.47) * 26 + Math.sin(i / 9) * 3.2;
      v = Math.max(38, Math.min(300, v));
      pts.push([(i / 120) * W, H - v]);
    }
    var d = pts.map(function (p2, i2) { return (i2 ? 'L' : 'M') + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1); }).join(' ');
    line.setAttribute('d', d);
    area.setAttribute('d', d + ' L' + W + ' ' + H + ' L0 ' + H + ' Z');

    var len = line.getTotalLength();
    line.style.strokeDasharray = len;
    line.style.strokeDashoffset = len;

    BG.add({
      el: el, from: 'enter', to: 'pin',
      update: function (p) {
        var draw = ease.io(span(p, 0.08, 0.82));
        line.style.strokeDashoffset = (len * (1 - draw)).toFixed(1);
        area.style.opacity = (draw * 0.9).toFixed(3);
        cursor.setAttribute('transform', 'translate(' + (draw * W).toFixed(1) + ',0)');
        cursor.style.opacity = draw > 0.01 && draw < 0.995 ? 0.6 : 0;

        var sIn = ease.out(span(p, 0.2, 0.5));
        side.style.opacity = sIn.toFixed(3);
        side.style.transform = 'translate3d(0,' + lerp(3, 0, sIn).toFixed(2) + 'vh,0)';
        BG.counters(el, span(p, 0.25, 0.85), ease.io);
      }
    });
  })();

  /* ══════════════ 15 · ABOUT ══════════════ */
  (function about() {
    var el = BG.track('about');
    if (!el || BG.reduced) return;

    var fig = q('.about__figure', el);
    var img = q('[data-about-img]', el);
    var lede = q('.about__lede', el);
    var facts = qa('.about__facts > div', el);
    var close = q('.about__close', el);

    lede.style.opacity = 0;
    facts.forEach(function (f) { f.style.opacity = 0; });
    if (close) close.style.opacity = 0;

    BG.add({
      el: el, from: 'enter', to: 'exit',
      update: function (p) {
        var open = ease.outQuint(span(p, 0.06, 0.42));
        fig.style.clipPath = 'inset(' + lerp(7, 0, open).toFixed(2) + '% 0% ' + lerp(7, 0, open).toFixed(2) + '% 0%)';
        img.style.transform = 'translate3d(0,' + lerp(-9, -1, span(p, 0, 1)).toFixed(2) + '%,0) scale(' + lerp(1.04, 1, open).toFixed(4) + ')';

        var tIn = ease.out(span(p, 0.14, 0.4));
        lede.style.opacity = tIn.toFixed(3);
        lede.style.transform = 'translate3d(0,' + lerp(2.4, 0, tIn).toFixed(2) + 'vh,0)';

        for (var i = 0; i < facts.length; i++) {
          var t = ease.out(clamp01((span(p, 0.22, 0.62) - i * 0.1) / 0.6));
          facts[i].style.opacity = t.toFixed(3);
          facts[i].style.transform = 'translate3d(0,' + lerp(14, 0, t).toFixed(1) + 'px,0)';
        }
        if (close) close.style.opacity = ease.out(span(p, 0.5, 0.7)).toFixed(3);
      }
    });
  })();

  /* ══════════════ 16 · CLOSING ══════════════ */
  (function ending() {
    var el = BG.track('end');
    if (!el || BG.reduced) return;

    var lines = qa('.end__big [data-split]').map(function (l) { return BG.splitChars(l); });
    var card = q('.end__card', el);
    var sliver = q('[data-end-sliver]', el);
    var sliverImg = q('img', sliver);

    /* 'enter'→'pin' rather than 'top'→'pin': the closing statement starts setting
       as the scene rises into view, so the seam after About is never a blank frame. */
    BG.add({
      el: el, from: 'enter', to: 'pin',
      update: function (p) {
        for (var l = 0; l < lines.length; l++) {
          var chars = lines[l];
          var lIn = span(p, 0.22 + l * 0.07, 0.62 + l * 0.07);
          for (var c = 0; c < chars.length; c++) {
            var t = ease.outQuint(clamp01((lIn - c * 0.02) / 0.7));
            chars[c].style.transform = 'translate3d(0,' + lerp(104, 0, t).toFixed(1) + '%,0)';
            chars[c].style.opacity = t.toFixed(3);
          }
        }
        var cIn = ease.out(span(p, 0.62, 0.80));
        card.style.opacity = cIn.toFixed(3);
        card.style.transform = 'translate3d(0,' + lerp(4, 0, cIn).toFixed(2) + 'vh,0)';

        /* the portrait returns as a sliver — the loop closing */
        var sIn = span(p, 0.45, 0.95);
        sliver.style.opacity = (ease.out(sIn) * 0.55).toFixed(3);
        sliverImg.style.transform = 'translate3d(0,' + lerp(6, -4, sIn).toFixed(2) + '%,0) scale(' + lerp(1.1, 1.02, sIn).toFixed(4) + ')';
      }
    });
  })();

})();
