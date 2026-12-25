/* ============================================================
   BRUK GETNET — lowest unique bid
   A playable version of the rule behind the auction platform:
   the lowest amount that exactly one person bid wins the round.
   ============================================================ */

(function () {
  'use strict';

  var MAX = 20;        // highest amount on the board
  var RIVALS = 14;     // simulated bidders per round
  var CROWD = 4;       // most rivals allowed on one amount, so columns stay in frame

  var root = document.querySelector('[data-bid]');
  if (!root) return;
  var board = root.querySelector('[data-bid-board]');
  var out = root.querySelector('[data-bid-out]');

  function rivals() {
    var counts = new Array(MAX + 1).fill(0);
    for (var placed = 0; placed < RIVALS;) {
      /* squaring leans the crowd towards low amounts, as real bidders do */
      var amount = 1 + Math.floor(Math.pow(Math.random(), 1.6) * MAX);
      if (counts[amount] < CROWD) { counts[amount]++; placed++; }
    }
    return counts;
  }

  function lowestUnique(counts) {
    for (var a = 1; a <= MAX; a++) if (counts[a] === 1) return a;
    return 0;
  }

  function verdict(mine, others, winner) {
    if (winner === mine) return 'You win with ' + mine + '. Nobody else bid it, and nothing lower was unique.';
    var why = others === 0 ? 'Your ' + mine + ' was unique, but not the lowest.'
      : others === 1 ? 'One other bidder also chose ' + mine + '.'
      : others + ' other bidders also chose ' + mine + '.';
    return why + (winner ? ' The winning bid was ' + winner + '.' : ' No bid was unique, so nobody wins.') + ' Try another.';
  }

  var cells = [];
  function play(mine) {
    var counts = rivals();
    var others = counts[mine];
    counts[mine]++;
    var winner = lowestUnique(counts);

    cells.forEach(function (cell, i) {
      var amount = i + 1;
      var dots = '';
      for (var d = 0; d < counts[amount]; d++) {
        dots += '<i' + (amount === mine && d === 0 ? ' class="is-me"' : '') + ' style="--d:' + (d * 60 + i * 14) + 'ms"></i>';
      }
      cell.dots.innerHTML = dots;
      cell.btn.classList.toggle('is-mine', amount === mine);
      cell.btn.classList.toggle('is-win', amount === winner);
      cell.btn.setAttribute('aria-pressed', amount === mine ? 'true' : 'false');
    });
    out.textContent = verdict(mine, others, winner);
  }

  for (var a = 1; a <= MAX; a++) (function (amount) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bid__cell';
    btn.setAttribute('aria-label', 'Bid ' + amount);
    btn.setAttribute('aria-pressed', 'false');
    btn.innerHTML = '<span class="bid__dots"></span><span class="bid__n">' + amount + '</span>';
    btn.addEventListener('click', function () { play(amount); });
    board.appendChild(btn);
    cells.push({ btn: btn, dots: btn.firstChild });
  })(a);

  root.hidden = false;
})();
