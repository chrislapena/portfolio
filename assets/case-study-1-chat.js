/* Follow-Up chat sheet for the Trending Categories prototype (frame coords 393x852, --u = 1 design px).
   thinking -> (3s) answer -> tap composer: typing -> send: thinking2 -> (3s) answer2. Close returns to Staff. */
window.createFollowUp = function (phone, onClose) {
  var DIR = 'assets/case-study-1/proto/', V = '?v=20261213b';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var SPARK = '<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M14 7C15 11.8 15.2 13 21 14C15.2 15 15 16.2 14 21C13 16.2 12.8 15 7 14C12.8 13 13 11.8 14 7Z" fill="#004F5D"/></svg>';
  var THINK_1 = ['Reading 48 quotes…', 'Finding patterns…', 'Writing answer…'];
  var THINK_2 = ['Analyzing staff feedback…', 'Pulling expert best practices…', 'Drafting suggestions…'];
  var THEMES = [['Rushed visits · 31', 126], ['Front desk delays · 9', 145], ['Unclear next steps · 4', 152], ['Questions brushed off · 3', 172], ['No follow-up call · 1', 138]];
  var ASK_1 = [['Compare to last month', 156], ['Which days are worst?', 154], ['How do other locations do?', 182]];
  var ASK_2 = [['Which fix matters most?', 163], ['Compare to last month', 156], ['How do other locations do?', 182]];

  function el(cls, parent, html) {
    var d = document.createElement('div');
    d.className = cls;
    if (html) d.innerHTML = html;
    if (parent) parent.appendChild(d);
    return d;
  }
  function img(src, parent, cls) {
    var i = document.createElement('img');
    i.src = DIR + src + V; i.alt = ''; i.draggable = false; if (cls) i.className = cls;
    parent.appendChild(i);
    return i;
  }
  function hot(parent, label, cls, fn) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'proto-hot ' + cls; b.setAttribute('aria-label', label);
    b.addEventListener('click', fn);
    parent.appendChild(b);
    return b;
  }
  // chip rows are real elements so they can scroll sideways, like in the design
  function chips(parent, list, y, kind) {
    var row = el('fu-row fu-row--' + kind, parent);
    row.style.top = 'calc(var(--u) * ' + y + ')';
    list.forEach(function (c) {
      var s = el('fu-chip', row);
      s.textContent = c[0]; s.style.width = 'calc(var(--u) * ' + c[1] + ')';
    });
    el('fu-end', row);
    dragX(row);
  }
  function dragX(row) {
    var x = null, left = 0;
    row.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; x = e.clientX; left = row.scrollLeft; row.setPointerCapture(e.pointerId); });
    row.addEventListener('pointermove', function (e) { if (x !== null) row.scrollLeft = left - (e.clientX - x); });
    ['pointerup', 'pointercancel'].forEach(function (t) { row.addEventListener(t, function () { x = null; }); });
  }

  var root = el('fu', phone); root.setAttribute('role', 'group'); root.setAttribute('aria-label', 'Prototype screen: Follow-Up chat');
  var dim = el('fu-dim', root);
  var sheet = el('fu-sheet', root);
  img('fu-head.png', sheet, 'fu-head');
  var thread = el('fu-thread', sheet);
  var msgs = el('fu-msgs', thread);
  el('fu-backdrop', sheet);   // solid white behind the pinned card, so scrolled messages never show above it
  var card = img('fu-card.png', sheet, 'fu-card');

  var turn1 = el('fu-turn1', msgs);
  var first = el('fu-q1', turn1); img('fu-msgs-a.png', first);
  var turn2 = el('fu-turn2', msgs);
  var second = el('fu-q2', turn2); img('fu-msgs-b.png', second);

  var sugg = el('fu-sugg', turn1); img('fu-msgs-a.png', sugg);
  chips(sugg, ASK_1, 24, 'ask'); chips(sugg, THEMES, 104, 'theme');
  chips(second, ASK_2, 346, 'ask'); chips(second, THEMES, 426, 'theme');
  var cover1 = el('fu-cover fu-cover--1', turn1), cover2 = el('fu-cover fu-cover--2', turn2);

  function thinkingRow(parent, y) {
    var row = el('fu-think', parent, '<span class="fu-av"><span class="fu-spark">' + SPARK + '</span></span><span class="fu-status" role="status"><span></span><span aria-hidden="true"></span></span>');
    row.style.top = 'calc(var(--u) * ' + y + ')';
    return row;
  }
  var think1 = thinkingRow(turn1, 106), think2 = thinkingRow(turn2, 84);

  var foot = el('fu-foot', sheet); img('fu-foot.png', foot);
  var composer = hot(foot, 'Ask a follow-up question', 'fu-composer', function () { setState('typing'); });
  var keys = el('fu-keys', sheet); img('fu-keys.png', keys);
  img('fu-foot.png', el('fu-ghost', keys));
  hot(keys, 'Send', 'fu-send', function () { setState('thinking2'); });
  hot(keys, 'Go (send)', 'fu-go', function () { setState('thinking2'); });
  hot(sheet, 'Close', 'fu-close', function () { onClose(); });

  var state = '', timers = [], closeTimer = null;
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function stopTimers() { timers.forEach(clearTimeout); timers = []; }
  var EASE = 'cubic-bezier(0, 0, 0.58, 1)';
  var SHEET_EASE = 'cubic-bezier(0.32, 0.72, 0, 1)';   // the sheet moves like the prototype's other bottom sheets
  function u() { return phone.clientWidth / 393; }
  function anim(e, frames, ms, easing) { if (!reduce.matches) e.animate(frames, { duration: ms, easing: easing || EASE }); }
  function fade(e, from, to, ms) { anim(e, [{ opacity: from }, { opacity: to }], ms); }
  // an answer arrives: the thinking row fades out, the answer fades in and the message area grows down to fit it (0.4s)
  function reveal(turn, cover, row, fromHeight) {
    var hidden = Math.max(0, turn.offsetHeight - fromHeight * u());
    anim(turn, [{ clipPath: 'inset(0 0 ' + hidden + 'px 0)' }, { clipPath: 'inset(0 0 0px 0)' }], 400);
    fade(cover, 1, 0, 400);
    if (!reduce.matches) row.animate([{ display: 'flex', opacity: 1 }, { display: 'flex', opacity: 0 }], { duration: 400, easing: EASE });
  }
  // Send: the whole conversation glides up so the new question lands where the first one started
  function scrollThread(to) {
    if (reduce.matches) { thread.scrollTop = to; return; }
    var from = thread.scrollTop, t0 = null;
    function step(t) {
      if (t0 === null) t0 = t;
      var p = Math.min(1, (t - t0) / 400), e = 1 - Math.pow(1 - p, 1.7);
      thread.scrollTop = from + (to - from) * e;
      if (p < 1 && state === 'thinking2') requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
    later(function () { thread.scrollTop = to; }, 450);   // lands even if frames are throttled
  }
  // the thinking loop from the design: hold 0.5s, then 0.45s to the next step (the sparkle turns 45 degrees and fades on every other one)
  function think(row, words) {
    var spark = row.querySelector('.fu-spark'), status = row.querySelector('.fu-status'), n = 0;
    var cur = status.firstChild, old = status.lastChild;
    function show() {
      var word = words[Math.floor(n / 2) % words.length];
      if (cur.textContent !== word) {
        old.textContent = cur.textContent; cur.textContent = word;
        if (old.textContent) { anim(old, [{ opacity: 1 }, { opacity: 0 }], 450, 'ease-in-out'); fade(cur, 0, 1, 450); }
      }
      spark.classList.toggle('is-dip', n % 2 === 1);
    }
    cur.textContent = ''; old.textContent = '';
    show();
    (function next() { later(function () { n = (n + 1) % 6; show(); later(next, 450); }, 500); })();
  }

  function setState(s) {
    var prev = state;
    state = s;
    stopTimers();
    root.setAttribute('data-state', s);
    composer.disabled = s !== 'answer';
    composer.tabIndex = s === 'answer' ? 0 : -1;
    if (s === 'thinking') {
      think(think1, THINK_1);
      later(function () { setState('answer'); }, 3000);
    } else if (s === 'answer') {
      if (prev === 'thinking') reveal(turn1, cover1, think1, 158);
    } else if (s === 'thinking2') {
      think(think2, THINK_2);
      fade(turn2, 0, 1, 400);
      scrollThread(396 * u());
      later(function () { setState('answer2'); }, 3000);
    } else if (s === 'answer2' && prev === 'thinking2') {
      reveal(turn2, cover2, think2, 136);
    }
  }

  function hide() {
    clearTimeout(closeTimer);
    stopTimers();
    root.getAnimations({ subtree: true }).forEach(function (a) { a.cancel(); });
    root.style.display = 'none';
  }
  hide();
  return {
    isOpen: function () { return root.style.display !== 'none' && !closeTimer; },
    open: function () {
      hide(); closeTimer = null;
      root.style.display = ''; root.style.pointerEvents = '';
      state = ''; setState('thinking');
      thread.scrollTop = 0;
      sheet.querySelectorAll('.fu-row').forEach(function (r) { r.scrollLeft = 0; });
      anim(sheet, [{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }], 380, SHEET_EASE);
      anim(dim, [{ opacity: 0 }, { opacity: 0.4 }], 380, SHEET_EASE);
    },
    close: function (animate) {
      if (root.style.display === 'none' || closeTimer) return;
      stopTimers();
      if (!animate || reduce.matches) { hide(); return; }
      root.style.pointerEvents = 'none';
      var o = { duration: 380, easing: SHEET_EASE, fill: 'forwards' };
      sheet.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(100%)' }], o);
      dim.animate([{ opacity: 0.4 }, { opacity: 0 }], o);
      closeTimer = setTimeout(function () { hide(); closeTimer = null; }, 380);
    }
  };
};
