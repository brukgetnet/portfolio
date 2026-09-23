/* ============================================================
   BRUK GETNET — scenes, act one
   Hero · Doctrine · Career index · Camunda · Performance ·
   Expedia · The Shift
   ============================================================ */

(function () {
  'use strict';
  var BG = window.BG;
  if (!BG) return;

  var span = BG.span, lerp = BG.lerp, ease = BG.ease, clamp01 = BG.clamp01;
  var q = BG.q, qa = BG.qa;

  /* ══════════════ 01 · HERO ══════════════ */
  (function hero() {
    var trackEl = BG.track('hero');
    if (!trackEl) return;

    var figure = q('[data-hero-figure]');
    var img = q('[data-hero-img]');
    var slug = q('[data-hero-slug]');
    var hint = q('[data-hero-hint]');
    var idBlock = q('[data-hero-id]');
    var words = qa('.hero__word').map(function (w) {
      return { el: w, chars: BG.splitChars(w) };
    });
    var nameLines = BG.splitLines(q('[data-split-lines]'));
    var roles = qa('.hero__roles li');

    if (BG.reduced) return;

    var WORD_START = 0, WORD_SPAN = 0.15;

    BG.add({
      el: trackEl, from: 'top', to: 'pin',
      update: function (p) {
        var mobile = BG.isMobile;

        /* Portrait: a band across the eyes that widens into the full frame. The
           band is deliberately off-centre — centred on the figure it would land on
           the black jacket and read as an empty rectangle rather than a face. */
        var open = ease.outQuint(span(p, 0.015, 0.60));
        figure.style.clipPath =
          'inset(' + lerp(17, 0, open).toFixed(2) + '% 0% ' + lerp(66, 0, open).toFixed(2) + '% 0%)';

        var drift = ease.io(span(p, 0.60, 1));
        var scale = lerp(1.26, 1.0, ease.out(span(p, 0, 0.62))) + drift * 0.07;
        var x = drift * (mobile ? 0 : BG.vw * 0.19);
        var y = lerp(0, mobile ? -BG.vh * 0.10 : -BG.vh * 0.02, drift);
        figure.style.transform =
          'translate3d(calc(-50% + ' + x.toFixed(1) + 'px), calc(-50% + ' + y.toFixed(1) + 'px), 0) scale(' + scale.toFixed(4) + ')';

        var bright = lerp(0.40, 1, ease.out(span(p, 0.04, 0.70)));
        var contrast = lerp(1.14, 1.0, span(p, 0.1, 0.8));
        img.style.filter = 'brightness(' + bright.toFixed(3) + ') contrast(' + contrast.toFixed(3) + ') saturate(' + lerp(0.62, 1, span(p, 0.2, 0.85)).toFixed(2) + ')';

        /* the four verbs, each one arriving and leaving on its own beat */
        for (var i = 0; i < words.length; i++) {
          var w = words[i];
          var local = span(p, WORD_START + i * WORD_SPAN, WORD_START + (i + 1) * WORD_SPAN);
          /* the first verb is already set when the page loads, so the opening frame
             is a composition rather than an empty screen waiting for a scroll */
          var vis = i === 0 ? local < 1 : (local > 0 && local < 1);
          w.el.style.opacity = vis ? 1 : 0;
          if (!vis) continue;
          var enter = i === 0 ? 1 : ease.outQuint(span(local, 0, 0.42));
          var exit = ease.in(span(local, 0.62, 1));
          for (var c = 0; c < w.chars.length; c++) {
            var stagger = c * 0.055;
            var ce = ease.outQuint(clamp01((enter - stagger) / (1 - stagger || 1)));
            var cy = lerp(0.9, 0, ce) - exit * 1.05;
            w.chars[c].style.transform = 'translate3d(0,' + (cy * 100).toFixed(2) + '%,0)';
            w.chars[c].style.opacity = (ce * (1 - exit)).toFixed(3);
          }
        }

        /* identity */
        var idIn = span(p, 0.735, 0.90);
        idBlock.style.opacity = ease.out(idIn).toFixed(3);
        for (var n = 0; n < nameLines.length; n++) {
          var ny = lerp(108, 0, ease.outQuint(clamp01((idIn - n * 0.18) / 0.82)));
          nameLines[n].style.transform = 'translate3d(0,' + ny.toFixed(2) + '%,0)';
        }
        for (var r = 0; r < roles.length; r++) {
          var ro = clamp01((span(p, 0.80, 0.97) - r * 0.12) / 0.76);
          roles[r].style.opacity = ro.toFixed(3);
          roles[r].style.transform = 'translate3d(0,' + lerp(10, 0, ease.out(ro)).toFixed(1) + 'px,0)';
        }

        slug.style.opacity = (1 - span(p, 0.86, 1)).toFixed(3);
        hint.style.opacity = (1 - span(p, 0.02, 0.14)).toFixed(3);
      }
    });
  })();

  /* ══════════════ 02 · DOCTRINE ══════════════ */
  (function doctrine() {
    var trackEl = BG.track('doctrine');
    if (!trackEl || BG.reduced) return;

    var rail = q('[data-doctrine-rail]');
    var items = qa('[data-stmt]').map(function (el) {
      return {
        el: el,
        lead: q('.stmt__lead', el),
        data: q('.stmt__data', el)
      };
    });
    var n = items.length;

    BG.add({
      el: trackEl, from: 'top', to: 'pin',
      update: function (p) {
        rail.style.transform = 'scaleY(' + ease.io(p).toFixed(4) + ')';

        var step = 1 / n;
        for (var i = 0; i < n; i++) {
          var it = items[i];
          var local = span(p, i / n, (i + 1) / n);
          var last = i === n - 1;
          /* Each statement owns the screen at the centre of its slot. Enter and exit
             windows deliberately overlap its neighbours' so the outgoing line is still
             travelling up as the next one rises — a handover, never an empty frame.
             The first statement is carried in by the page itself rather than animated. */
          var c = (i + 0.5) * step;
          var enter = i === 0 ? 1 : ease.outQuint(span(p, c - 0.62 * step, c - 0.18 * step));
          var exit = last ? 0 : ease.in(span(p, c + 0.18 * step, c + 0.62 * step));
          var vis = enter > 0.001 && exit < 0.999;

          it.el.style.opacity = vis ? (enter * (1 - exit)).toFixed(3) : 0;
          if (!vis) continue;

          /* the statement arrives oversized, then settles as its number appears */
          var settle = ease.out(span(local, 0.06, 0.62));
          var s = lerp(1.06, 0.92, settle) * (1 - exit * 0.06);
          it.lead.style.transform =
            'translate3d(0,' + (lerp(8, 0, enter) - exit * 7).toFixed(1) + 'vh,0) scale(' + s.toFixed(4) + ')';
          it.lead.style.transformOrigin = '0% 0%';

          var dIn = ease.outQuint(span(local, 0.22, 0.6));
          it.data.style.opacity = (dIn * (1 - exit)).toFixed(3);
          it.data.style.transform = 'translate3d(0,' + lerp(4.5, 0, dIn).toFixed(2) + 'vh,0)';

          BG.counters(it.el, span(local, 0.24, 0.82));
        }
      }
    });
  })();

  /* ══════════════ 03 · CAREER INDEX ══════════════ */
  (function careerIndex() {
    var listEl = BG.track('index');
    if (!listEl || BG.reduced) return;

    var line = q('[data-index-line]');
    var rows = qa('[data-index-row]');

    BG.add({
      el: listEl, from: 'enter', to: 'bottom',
      update: function (p) {
        var g = ease.io(span(p, 0.12, 0.95));
        line.style.transform = 'scaleY(' + g.toFixed(4) + ')';
        for (var i = 0; i < rows.length; i++) {
          var t = clamp01((g - i / rows.length) * rows.length * 1.3);
          rows[i].style.opacity = lerp(0.3, 1, ease.out(t)).toFixed(3);
          rows[i].style.transform = 'translate3d(' + lerp(-14, 0, ease.out(t)).toFixed(1) + 'px,0,0)';
        }
      }
    });
  })();

  /* ══════════════ chapter headers: the company name holds, then releases ══ */
  ['camundaHead', 'expediaHead', 'reveloHead', 'aqHead', 'p1Head', 'p2Head', 'p3Head'].forEach(function (name) {
    var el = BG.track(name);
    if (!el || BG.reduced) return;
    var title = q('[data-chapter-title], .proj__title', el);
    var meta = q('.chapter__meta, .chips', el);
    var thesis = q('.chapter__thesis', el);
    var no = q('.chapter__no, .proj__no', el);

    BG.add({
      el: el, from: 'enter', to: 'exit',
      update: function (p) {
        var inP = ease.outQuint(span(p, 0.08, 0.52));
        if (no) { no.style.opacity = inP.toFixed(3); }
        if (title) {
          title.style.transform =
            'translate3d(0,' + (lerp(9, 0, inP) - span(p, 0.55, 1) * 7).toFixed(2) + 'vh,0)';
          title.style.opacity = (inP * (1 - span(p, 0.86, 1) * 0.55)).toFixed(3);
        }
        if (meta) {
          var m = ease.out(span(p, 0.2, 0.62));
          meta.style.opacity = m.toFixed(3);
          meta.style.transform = 'translate3d(0,' + lerp(2.4, 0, m).toFixed(2) + 'vh,0)';
        }
        if (thesis) {
          var t = ease.out(span(p, 0.3, 0.72));
          thesis.style.opacity = t.toFixed(3);
          thesis.style.transform = 'translate3d(0,' + lerp(3.2, 0, t).toFixed(2) + 'vh,0)';
        }
      }
    });
  });

  /* ══════════════ 04 · CAMUNDA ══════════════ */
  (function growth() {
    var el = BG.track('growth');
    if (!el || BG.reduced) return;

    var big = q('.growth__big', el);
    var from = q('.growth__from', el);
    var cap = q('.growth__cap', el);
    var barsWrap = q('[data-growth-bars]', el);

    /* a rising histogram standing in for three years of adoption */
    var COUNT = 44, bars = [];
    for (var i = 0; i < COUNT; i++) {
      var b = document.createElement('i');
      barsWrap.appendChild(b);
      var t = i / (COUNT - 1);
      bars.push(0.16 + Math.pow(t, 1.55) * 0.84);
    }
    var barEls = qa('i', barsWrap);

    BG.add({
      el: el, from: 'top', to: 'pin',
      update: function (p) {
        var t = span(p, 0.06, 0.78);
        BG.counters(el, t, ease.out);
        big.style.transform = 'scale(' + lerp(0.94, 1.02, ease.out(t)).toFixed(4) + ')';
        big.style.opacity = (1 - span(p, 0.9, 1) * 0.4).toFixed(3);
        from.style.opacity = (1 - span(p, 0.04, 0.3)).toFixed(3);
        cap.style.opacity = ease.out(span(p, 0.3, 0.6)).toFixed(3);

        var reach = ease.io(t) * COUNT;
        for (var i = 0; i < COUNT; i++) {
          var fill = clamp01(reach - i);
          barEls[i].style.transform = 'scaleY(' + (bars[i] * fill).toFixed(4) + ')';
        }
      }
    });
  })();

  (function collab() {
    var el = BG.track('collab');
    if (!el || BG.reduced) return;

    var wires = qa('[data-cv-wire]', el).map(function (w) {
      var len = w.getTotalLength();
      w.style.strokeDasharray = len;
      w.style.strokeDashoffset = len;
      return { el: w, len: len };
    });
    var nodes = qa('[data-cv-node]', el);
    var contested = q('[data-cv-contested]', el);
    var peers = qa('[data-cv-peer]', el);
    var state = q('[data-collab-state]', el);
    var text = q('.collab__text', el);

    /* waypoints per collaborator, in the svg's own coordinate space */
    var paths = [
      [[120, 96], [196, 104], [300, 112], [352, 196], [360, 206]],
      [[470, 60], [430, 120], [372, 188], [358, 200], [346, 210]],
      [[150, 210], [230, 224], [300, 230], [340, 224], [352, 214]]
    ];
    var labels = [
      [0.00, 'Three editors · one document'],
      [0.38, 'Simultaneous edits, same element'],
      [0.60, 'Conflict detected'],
      [0.78, 'Resolved — no data lost']
    ];
    var lastLabel = '';

    function at(pts, t) {
      var seg = (pts.length - 1) * clamp01(t);
      var i = Math.min(Math.floor(seg), pts.length - 2);
      var f = seg - i;
      return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)];
    }

    BG.add({
      el: el, from: 'enter', to: 'pin',
      update: function (p) {
        var tIn = ease.out(span(p, 0.06, 0.34));
        text.style.opacity = tIn.toFixed(3);
        text.style.transform = 'translate3d(0,' + lerp(3, 0, tIn).toFixed(2) + 'vh,0)';

        for (var i = 0; i < nodes.length; i++) {
          var nt = ease.out(clamp01((span(p, 0.1, 0.5) - i * 0.1) / 0.5));
          nodes[i].style.opacity = nt.toFixed(3);
          nodes[i].style.transform = 'scale(' + lerp(0.86, 1, nt).toFixed(3) + ')';
          nodes[i].style.transformOrigin = 'center';
        }
        for (var w = 0; w < wires.length; w++) {
          var wt = ease.io(clamp01((span(p, 0.16, 0.6) - w * 0.08) / 0.6));
          wires[w].el.style.strokeDashoffset = (wires[w].len * (1 - wt)).toFixed(1);
        }

        var move = span(p, 0.3, 0.8);
        for (var k = 0; k < peers.length; k++) {
          var pos = at(paths[k], clamp01(move * 1.05 - k * 0.04));
          var vis = ease.out(span(p, 0.26 + k * 0.05, 0.42 + k * 0.05));
          peers[k].style.opacity = (vis * (1 - span(p, 0.92, 1) * 0.8)).toFixed(3);
          peers[k].setAttribute('transform', 'translate(' + pos[0].toFixed(1) + ',' + pos[1].toFixed(1) + ')');
        }

        var conflict = p > 0.6 && p < 0.78;
        contested.style.strokeWidth = conflict ? 2.2 : 1.25;
        contested.style.opacity = conflict ? 1 : contested.style.opacity;

        var lbl = labels[0][1];
        for (var l = 0; l < labels.length; l++) if (p >= labels[l][0]) lbl = labels[l][1];
        if (lbl !== lastLabel) { lastLabel = lbl; state.textContent = lbl; }
      }
    });
  })();

  (function modern() {
    var el = BG.track('modern');
    if (!el || BG.reduced) return;
    var wrap = q('[data-modern-cells]', el);
    var text = q('.modern__text', el);

    for (var c = 0; c < 100; c++) wrap.appendChild(document.createElement('i'));
    var cells = qa('i', wrap);

    BG.add({
      el: el, from: 'enter', to: 'center',
      update: function (p) {
        var t = ease.io(span(p, 0.25, 0.95));
        var filled = Math.round(t * 50);
        for (var i = 0; i < cells.length; i++) cells[i].classList.toggle('is-on', i < filled);
        BG.counters(el, span(p, 0.25, 0.95), ease.out);
        var tx = ease.out(span(p, 0.3, 0.8));
        text.style.opacity = tx.toFixed(3);
        text.style.transform = 'translate3d(0,' + lerp(3, 0, tx).toFixed(2) + 'vh,0)';
      }
    });
  })();

  (function record() {
    var el = BG.track('record');
    if (!el || BG.reduced) return;
    var items = qa('[data-record-item]', el);

    BG.add({
      el: el, from: 'enter', to: 'center',
      update: function (p) {
        BG.counters(el, span(p, 0.3, 0.9), ease.out);
        for (var i = 0; i < items.length; i++) {
          var t = ease.outQuint(clamp01((span(p, 0.2, 0.85) - i * 0.11) / 0.6));
          items[i].style.opacity = t.toFixed(3);
          items[i].style.transform = 'translate3d(0,' + lerp(28, 0, t).toFixed(1) + 'px,0)';
        }
      }
    });
  })();

  /* ══════════════ 05 · PERFORMANCE ══════════════ */
  (function perf() {
    var el = BG.track('perf');
    if (!el || BG.reduced) return;

    var title = q('[data-perf-title]', el);
    var gauges = qa('[data-gauge]', el).map(function (g) {
      return {
        el: g,
        fill: q('[data-gauge-fill]', g),
        min: parseFloat(q('[data-gauge-fill]', g).dataset.min),
        steps: qa('.gauge__steps li', g),
        delta: q('.gauge__delta', g)
      };
    });
    var how = q('.perf__how', el);
    /* the two measurements resolve in sequence, so the eye has somewhere to go */
    var windows = [[0.22, 0.58], [0.48, 0.84]];

    gauges.forEach(function (g) { g.el.style.opacity = 0; g.delta.style.opacity = 0; });

    BG.add({
      el: el, from: 'enter', to: 'pin',
      update: function (p) {
        /* the title has already arrived by the time the section pins */
        var tIn = ease.outQuint(span(p, 0.02, 0.16));
        title.style.opacity = (tIn * (1 - span(p, 0.92, 1) * 0.5)).toFixed(3);
        title.style.transform = 'translate3d(0,' + (lerp(5, 0, tIn) - span(p, 0.6, 1) * 3).toFixed(2) + 'vh,0)';

        gauges.forEach(function (g, i) {
          var t = span(p, windows[i][0], windows[i][1]);
          var e = ease.io(t);
          var appear = ease.out(span(p, windows[i][0] - 0.1, windows[i][0] + 0.04));
          g.el.style.opacity = appear.toFixed(3);
          g.el.style.transform = 'translate3d(0,' + lerp(2.6, 0, appear).toFixed(2) + 'vh,0)';
          BG.counters(g.el, t, ease.io);
          g.fill.style.transform = 'scaleX(' + lerp(1, g.min, e).toFixed(4) + ')';
          var stage = Math.min(g.steps.length - 1, Math.floor(e * g.steps.length));
          for (var s = 0; s < g.steps.length; s++) {
            g.steps[s].classList.toggle('is-passed', s <= stage && e > 0.02);
          }
          g.delta.style.opacity = (e > 0.97 ? 1 : 0).toFixed(0);
        });

        how.style.opacity = ease.out(span(p, 0.7, 0.92)).toFixed(3);
      }
    });
  })();

  /* ══════════════ 06 · EXPEDIA · architecture ══════════════ */
  (function arch() {
    var el = BG.track('arch');
    if (!el || BG.reduced) return;

    var flow = q('[data-arch-flow]', el);
    var nodes = qa('[data-arch-node]', el);
    var spine = q('[data-arch-spine]', el);
    var packet = q('[data-arch-packet]', el);
    var stageLbl = q('[data-arch-stage]', el);
    var caption = q('.arch__caption', el);

    var STAGES = ['Request received', 'Balanced at the edge', 'Routed through the API',
      'Identity verified', 'Handled by a service', 'Packaged as an image',
      'Scheduled and scaled', 'Data read and written', 'Returned to the client'];

    var centres = [];
    function measure() {
      centres = nodes.map(function (n) { return n.offsetTop + n.offsetHeight / 2; });
    }
    measure();
    window.addEventListener('resize', function () { setTimeout(measure, 160); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);

    var lastStage = -1;

    BG.add({
      el: el, from: 'top', to: 'pin',
      update: function (p) {
        caption.style.opacity = ease.out(span(p, 0.01, 0.12)).toFixed(3);

        var build = span(p, 0.05, 0.92);
        spine.style.transform = 'scaleY(' + ease.io(build).toFixed(4) + ')';

        var cursor = build * (nodes.length - 1);
        for (var i = 0; i < nodes.length; i++) {
          var t = clamp01(cursor - i + 1);
          var active = Math.abs(cursor - i) < 0.6;
          nodes[i].style.opacity = lerp(0.12, active ? 1 : 0.55, ease.out(t)).toFixed(3);
          nodes[i].style.transform = 'translate3d(' + lerp(16, 0, ease.out(t)).toFixed(1) + 'px,0,0)';
        }

        if (centres.length) {
          var idx = Math.min(Math.floor(cursor), centres.length - 2);
          var f = clamp01(cursor - idx);
          var y = lerp(centres[idx], centres[idx + 1], ease.io(f));
          packet.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)';
          packet.style.opacity = (span(p, 0.04, 0.1) * (1 - span(p, 0.95, 1))).toFixed(3);
        }

        var s = Math.min(STAGES.length - 1, Math.round(cursor));
        if (s !== lastStage) { lastStage = s; stageLbl.textContent = STAGES[s]; }
      }
    });
  })();

  (function figs() {
    var el = BG.track('figs');
    if (!el || BG.reduced) return;
    var items = qa('[data-fig]', el);
    BG.add({
      el: el, from: 'enter', to: 'center',
      update: function (p) {
        BG.counters(el, span(p, 0.25, 0.9), ease.io);
        for (var i = 0; i < items.length; i++) {
          var t = ease.outQuint(clamp01((span(p, 0.18, 0.8) - i * 0.13) / 0.62));
          items[i].style.opacity = t.toFixed(3);
          items[i].style.transform = 'translate3d(0,' + lerp(34, 0, t).toFixed(1) + 'px,0)';
        }
      }
    });
  })();

  /* ══════════════ 07 · THE SHIFT ══════════════ */
  (function shift() {
    var el = BG.track('shift');
    if (!el || BG.reduced) return;

    var lineA = q('[data-shift-a]', el);
    var lineB = q('[data-shift-b]', el);
    var doc = q('[data-shift-doc]', el);
    var label = q('[data-doc-label]', el);
    var cells = qa('[data-doc-cell]', el);

    /* one document, read five different ways */
    var VARIANTS = [
      ['function resolveConflict(local, remote) {',
        '  const base = merge(local.ops, remote.ops);',
        '  return rebase(base, document.revision);',
        '}',
        'assert(noDataLoss(document));',
        'ship(release: "v1.9.0");'],
      ['Task: resolve a merge conflict between two',
        'concurrent edit streams in a collaborative',
        'editor. Explain the ordering guarantee your',
        'solution relies on.',
        'Constraints: no data loss, deterministic.',
        'Return the implementation and the reasoning.'],
      ['Criterion 1 — Code correctness',
        'Criterion 2 — Reasoning quality',
        'Criterion 3 — Factual accuracy',
        'Criterion 4 — Instruction adherence',
        'Scale: 1 (fails) — 5 (meets the reference)',
        'Reference answer attached.'],
      ['Code correctness ............ 4 / 5',
        'Reasoning quality ........... 3 / 5',
        'Factual accuracy ............ 5 / 5',
        'Instruction adherence ....... 2 / 5',
        'Response ranked: B over A',
        'Composite: below reference.'],
      ['Failure pattern — states the ordering',
        'guarantee but never applies it.',
        'Ignores the second constraint entirely.',
        'Pattern recurs on multi-step tasks.',
        'Feedback returned to training.',
        'Documented. Next sample.']
    ];
    var LABELS = ['Source', 'Prompt', 'Rubric', 'Score', 'Failure pattern'];

    /* stack every variant so the swap is scrubbable in both directions */
    cells.forEach(function (cell, row) {
      cell.textContent = '';
      cell.classList.add('doc__c--stack');
      VARIANTS.forEach(function (set, v) {
        var s = document.createElement('span');
        s.className = 'dv';
        s.textContent = set[row];
        s.style.opacity = v === 0 ? 1 : 0;
        cell.appendChild(s);
      });
    });
    var stacks = cells.map(function (c) { return qa('.dv', c); });
    var lastLabel = -1;

    /* Statement one runs on its own, longer track that opens while the scene is
       still entering the viewport. The stage is already three-quarters on screen
       by then, so the handover from the previous chapter never lands on an empty
       frame — which is what a 'top'→'pin' range alone would have produced. */
    BG.add({
      el: el, from: 'enter', to: 'pin',
      update: function (p) {
        var aIn = ease.outQuint(span(p, 0.20, 0.33));
        var aOut = ease.in(span(p, 0.45, 0.53));
        lineA.style.opacity = (aIn * (1 - aOut)).toFixed(3);
        lineA.style.transform = 'translate3d(0,' + (lerp(4, 0, aIn) - aOut * 5).toFixed(2) + 'vh,0) scale(' + (1 - aOut * 0.05).toFixed(4) + ')';
      }
    });

    BG.add({
      el: el, from: 'top', to: 'pin',
      update: function (p) {
        /* the document, transforming */
        var dIn = ease.outQuint(span(p, 0.26, 0.36));
        var dOut = ease.in(span(p, 0.78, 0.88));
        doc.style.opacity = (dIn * (1 - dOut)).toFixed(3);
        doc.style.transform = 'translate3d(0,' + (lerp(5, 0, dIn) - dOut * 4).toFixed(2) + 'vh,0) scale(' + lerp(0.97, 1, dIn) * (1 - dOut * 0.04) + ')';

        /* The document rewrites itself one line at a time. Cross-fading whole
           variants on top of each other double-exposed the type and made it
           unreadable, so each row clears before its replacement arrives and the
           rows are staggered — the block reads as being retyped, never as a blur. */
        var stage = span(p, 0.34, 0.80) * (VARIANTS.length - 1);
        var idx = Math.min(Math.floor(stage), VARIANTS.length - 2);
        var f = ease.io(clamp01(stage - idx));
        var nRows = stacks.length;
        for (var r = 0; r < nRows; r++) {
          var rowShift = clamp01((f - r * (0.5 / nRows)) / 0.5);
          var outO = 1 - clamp01(rowShift / 0.42);
          var inO = clamp01((rowShift - 0.38) / 0.62);
          for (var v = 0; v < stacks[r].length; v++) {
            var o = v === idx ? outO : v === idx + 1 ? inO : 0;
            var sh = v === idx ? (1 - outO) * -0.42 : (1 - inO) * 0.42;
            stacks[r][v].style.opacity = o.toFixed(3);
            stacks[r][v].style.transform = 'translate3d(0,' + (sh * 100).toFixed(1) + '%,0)';
          }
        }
        var li = Math.min(LABELS.length - 1, Math.round(stage));
        if (li !== lastLabel) { lastLabel = li; label.textContent = LABELS[li]; }

        /* statement two */
        var bIn = ease.outQuint(span(p, 0.84, 0.95));
        lineB.style.opacity = bIn.toFixed(3);
        lineB.style.transform = 'translate3d(0,' + lerp(4, 0, bIn).toFixed(2) + 'vh,0)';
      }
    });
  })();

})();
