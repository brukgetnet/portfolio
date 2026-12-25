/* ============================================================
   BRUK GETNET — scenes
   The two scroll-driven moments: the opening and the closing.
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

  /* ══════════════ CLOSING ══════════════ */
  (function ending() {
    var el = BG.track('end');
    if (!el || BG.reduced) return;

    var lines = qa('.end__big [data-split]').map(function (l) { return BG.splitChars(l); });
    var card = q('.end__card', el);
    var sliver = q('[data-end-sliver]', el);
    var sliverImg = q('img', sliver);

    /* 'enter'→'pin' rather than 'top'→'pin': the closing statement starts setting
       as the scene rises into view, so the seam after Skills is never a blank frame. */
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
