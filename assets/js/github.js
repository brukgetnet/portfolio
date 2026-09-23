/* ============================================================
   BRUK GETNET — public repository data
   Live from the GitHub REST API where it is available.
   Nothing here is invented: if the request fails, a static list of
   repository names is shown and every count disappears with it.
   ============================================================ */

(function () {
  'use strict';
  var BG = window.BG;
  var USER = 'brukcodes';
  var API = 'https://api.github.com/users/' + USER + '/repos?per_page=100&sort=pushed';

  var statusEl = document.querySelector('[data-gh-status]');
  var listEl = document.querySelector('[data-gh-repos]');
  var gridEl = document.querySelector('[data-gh-grid]');
  var windowEl = document.querySelector('[data-gh-window]');
  var activityEl = document.querySelector('.gh__activity');
  if (!listEl) return;

  /* Static fallback: names, languages and upstream descriptions only.
     No stars, forks, commit counts or contribution totals are ever guessed. */
  var FALLBACK = [
    { name: 'Megatron-LM', language: 'Python', description: 'Ongoing research training transformer models at scale.', fork: true, parent: 'NVIDIA/Megatron-LM' },
    { name: 'claude-code-templates', language: 'Python', description: 'CLI tool for configuring and monitoring Claude Code.', fork: true, parent: 'davila7/claude-code-templates' },
    { name: 'agentmemory', language: 'TypeScript', description: 'Persistent memory for AI coding agents, based on real-world benchmarks.', fork: true, parent: 'rohitg00/agentmemory' },
    { name: 'DeepSeek-TUI', language: 'Rust', description: 'Coding agent for DeepSeek models that runs in the terminal.', fork: true, parent: 'Hmbown/Codewhale' },
    { name: 'restaurant-menu', language: 'TypeScript', description: '', fork: false, parent: '' },
    { name: 'GhostTrack', language: 'Python', description: 'Tool to track location or mobile number.', fork: true, parent: 'HunxByts/GhostTrack' }
  ];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function row(r, live) {
    var meta = [];
    if (live && r.stargazers_count > 0) meta.push('<em>' + r.stargazers_count + '</em> ' + (r.stargazers_count === 1 ? 'star' : 'stars'));
    if (live && r.pushed_at) meta.push('pushed ' + new Date(r.pushed_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }));
    if (r.fork) meta.push(r.parent ? 'fork of ' + esc(r.parent) : 'fork');

    var url = live ? r.html_url : 'https://github.com/' + USER + '/' + encodeURIComponent(r.name);

    return '<li><a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer" data-cursor-label="Open">' +
      '<span class="gh__repo-top"><span class="gh__repo-name">' + esc(r.name) + '</span>' +
      (r.language ? '<span class="gh__repo-meta">' + esc(r.language) + '</span>' : '') + '</span>' +
      '<span class="gh__repo-desc">' + esc(r.description || '') + '</span>' +
      '<span class="gh__repo-foot">' + meta.map(function (m) { return '<span>' + m + '</span>'; }).join('') + '</span>' +
      '</a></li>';
  }

  function reveal() {
    var items = Array.prototype.slice.call(listEl.children);
    items.forEach(function (li, i) {
      if (BG && BG.reduced) { li.style.opacity = 1; return; }
      li.style.transform = 'translate3d(0,24px,0)';
      var show = function () {
        li.style.transition = 'opacity .8s cubic-bezier(.22,1,.36,1) ' + (i % 2) * 0.07 + 's, transform .8s cubic-bezier(.22,1,.36,1) ' + (i % 2) * 0.07 + 's';
        li.style.opacity = 1;
        li.style.transform = 'none';
      };
      if (BG && BG.inView) BG.inView(li, show); else show();
    });
    if (BG) BG.remeasure();
  }

  /* 52 weeks of push activity, derived only from real timestamps */
  function paintActivity(repos) {
    var WEEKS = 52;
    var now = Date.now();
    var week = 7 * 24 * 3600 * 1000;
    var buckets = new Array(WEEKS).fill(0);
    var any = false;

    repos.forEach(function (r) {
      if (!r.pushed_at) return;
      var age = Math.floor((now - new Date(r.pushed_at).getTime()) / week);
      if (age >= 0 && age < WEEKS) { buckets[WEEKS - 1 - age] += 1; any = true; }
    });

    if (!any) { activityEl.hidden = true; return; }

    var max = Math.max.apply(null, buckets);
    var frag = '';
    for (var i = 0; i < WEEKS; i++) {
      frag += '<i' + (buckets[i] > 0 ? ' class="is-hot"' : '') + ' data-v="' + (buckets[i] / max).toFixed(3) + '"></i>';
    }
    gridEl.innerHTML = frag;
    gridEl.setAttribute('aria-label',
      'Fifty-two weekly buckets showing which weeks public repositories were last pushed to.');

    var first = new Date(now - (WEEKS - 1) * week);
    windowEl.textContent = first.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) +
      ' — ' + new Date(now).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

    var cells = Array.prototype.slice.call(gridEl.children);
    if (BG && BG.reduced) {
      cells.forEach(function (c) { c.style.transform = 'scaleY(' + Math.max(0.1, +c.dataset.v) + ')'; });
      return;
    }
    if (BG) {
      BG.add({
        el: activityEl, from: 'enter', to: 'center',
        update: function (p) {
          var g = BG.ease.out(BG.span(p, 0.1, 0.9)) * cells.length;
          for (var i = 0; i < cells.length; i++) {
            var t = BG.clamp01(g - i);
            var v = Math.max(0.08, +cells[i].dataset.v);
            cells[i].style.transform = 'scaleY(' + (0.08 + (v - 0.08) * t).toFixed(3) + ')';
          }
        }
      });
    }
  }

  function renderFallback(reason) {
    listEl.innerHTML = FALLBACK.map(function (r) { return row(r, false); }).join('');
    statusEl.textContent = 'Showing a selected static list — ' + reason +
      '. Every entry links to the repository on GitHub.';
    if (activityEl) activityEl.hidden = true;
    reveal();
  }

  function render(repos) {
    var picked = repos
      .filter(function (r) { return !r.archived; })
      .sort(function (a, b) {
        var s = (b.stargazers_count || 0) - (a.stargazers_count || 0);
        if (s !== 0) return s;
        return new Date(b.pushed_at) - new Date(a.pushed_at);
      })
      .slice(0, 6);

    if (!picked.length) { renderFallback('no public repositories were returned'); return; }

    listEl.innerHTML = picked.map(function (r) { return row(r, true); }).join('');
    statusEl.textContent = repos.length + ' public repositories · live from the GitHub API';
    paintActivity(repos);
    reveal();
  }

  function load() {
    if (!('fetch' in window)) { renderFallback('this browser cannot request live data'); return; }
    var ctrl = 'AbortController' in window ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 6500);

    fetch(API, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: ctrl ? ctrl.signal : undefined
    })
      .then(function (res) {
        if (!res.ok) throw new Error(res.status === 403 ? 'the GitHub API rate limit was reached' : 'GitHub returned ' + res.status);
        return res.json();
      })
      .then(function (data) {
        clearTimeout(timer);
        if (!Array.isArray(data)) throw new Error('unexpected response');
        render(data);
      })
      .catch(function (err) {
        clearTimeout(timer);
        renderFallback(err && /rate limit/.test(err.message) ? err.message : 'live GitHub data is unavailable right now');
      });
  }

  if ('requestIdleCallback' in window) requestIdleCallback(load, { timeout: 2200 });
  else setTimeout(load, 600);
})();
