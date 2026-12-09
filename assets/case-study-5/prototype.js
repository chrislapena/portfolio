// Case study 5: the clickable Social Queues prototype, wired like the "Prototype Instructions" frames (P01-P26) in Figma.
// Each screen is a picture of a 1440 x 1058 frame. P01 is taller and scrolls while its left navigation stays put; on P20-P24 only the
// ticket list scrolls. Invisible buttons sit on the clickable parts; a click on anything else flashes them as a hint.
(function () {
  var root = document.querySelector('[data-proto5]');
  if (!root) return;
  var BASE = (document.currentScript && document.currentScript.src) ? new URL('proto/', document.currentScript.src).href : 'assets/case-study-5/proto/';
  var VER = '?v=3';                       // bump when a screen is re-exported, so browsers fetch the new picture
  var W = 1440, H = 1058;
  var LIST = { x: 64, y: 190, w: 359, h: 823 };

  // id: [height, hotspots, extras]; hotspot: [x, y, w, h, next, label] in the 1440px design space.
  // extras: all = a click anywhere goes on; list = scrolling ticket list; nav = fixed left navigation; end = shows Reset Prototype
  var S = {
    p01: [1571, [[1310, 241, 53, 32, 'p02', 'Edit Create Social Content']], { nav: true }],
    p02: [H, [[1237, 252, 147, 32, 'p03', 'New content strategy']]],
    p03: [H, [[460, 458, 584, 40, 'p04', 'Assignee field']]],
    p04: [H, [[461, 640, 582, 36, 'p05', 'Jon Snow']]],
    p05: [H, [[876, 376, 168, 40, 'p06', 'Tag color']]],
    p06: [H, [[454, 651, 28, 28, 'p07', 'Separate content for nearby locations']]],
    p07: [H, [[484, 712, 220, 32, 'p08', 'Distance']]],
    p08: [H, [[485, 755, 218, 32, 'p09', '2 miles']]],
    p09: [H, [[925, 785, 119, 32, 'p10', 'Create Strategy']]],
    p10: [H, [[756, 348, 98, 32, 'p11', 'Subscribe']]],
    p11: [H, [[334, 360, 48, 28, 'p12', 'Select 27 North']]],
    p12: [H, [[844, 478, 28, 28, 'p13', 'Select Maxwell']]],
    p13: [H, [[340, 654, 28, 28, 'p14', 'Select The Wood Apartments']]],
    p14: [H, [[1049, 887, 115, 32, 'p15', 'Next: Schedule']]],
    p15: [H, [[760, 538, 200, 32, 'p16', 'Friday time window']]],
    p16: [H, [[773, 657, 214, 36, 'p17', 'Custom time']]],
    p17: [H, [[1008, 906, 156, 32, 'p18', 'Subscribe 3 Locations']]],
    p18: [H, [], { all: 'p19' }],
    p19: [H, [[112, 820, 300, 160, 'p20', 'Social Queues']]],
    p20: [H, [[981, 1010, 107, 32, 'p21', 'Start Working']], { list: 'list20' }],
    p21: [H, [[957, 1010, 131, 32, 'p22', 'Send for Approval']], { list: 'list21' }],
    p22: [H, [], { list: 'list22', all: 'p23' }],
    p23: [H, [], { list: 'list23', all: 'p24' }],
    p24: [H, [], { list: 'list24', all: 'p25' }],
    p25: [H, [], { all: 'p26' }],
    p26: [H, [], { end: true }]
  };
  var START = 'p01';

  function url(n) { return BASE + n + '.webp' + VER; }
  function flash(b) {
    b.classList.remove('proto-flash'); void b.offsetWidth; b.classList.add('proto-flash');
    setTimeout(function () { b.classList.remove('proto-flash'); }, 1000);
  }
  function box(el, x, y, w, h, tall) {
    el.style.left = (x / W * 100) + '%'; el.style.top = (y / tall * 100) + '%';
    el.style.width = (w / W * 100) + '%'; el.style.height = (h / tall * 100) + '%';
  }

  root.textContent = '';
  var scroller = document.createElement('div');
  scroller.className = 'p3-scroll';
  root.appendChild(scroller);
  var screens = {}, navs = {};

  Object.keys(S).forEach(function (id) {
    var d = S[id], x = d[2] || {}, el = document.createElement('div'), imgs = [];
    el.className = 'p3-screen'; el.setAttribute('data-screen', id);
    function pic(parent, name, w, h, alt) {
      var im = document.createElement('img');
      im.alt = alt; im.width = w; im.height = h; im.draggable = false; im.decoding = 'async';
      im.setAttribute('data-src', url(name)); parent.appendChild(im); imgs.push(im);
      return im;
    }
    pic(el, id, W, d[0], 'Social Queues prototype screen ' + Number(id.slice(1)) + ' of ' + Object.keys(S).length);
    var list = null;
    if (x.list) {
      list = document.createElement('div'); list.className = 'p5-list'; list.tabIndex = 0;
      list.setAttribute('role', 'region'); list.setAttribute('aria-label', 'Ticket list');
      box(list, LIST.x, LIST.y, LIST.w, LIST.h, d[0]);
      pic(list, x.list, 359, 2060, '');
      el.appendChild(list);
    }
    d[1].forEach(function (h) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'proto-hot'; b.setAttribute('aria-label', h[5]);
      box(b, h[0], h[1], h[2], h[3], d[0]);
      b.addEventListener('click', function (e) { e.stopPropagation(); go(h[4]); });
      el.appendChild(b);
    });
    if (x.all) {
      // the whole screen is clickable; a keyboard-only button gives the same step to people who do not use a pointer
      el.classList.add('p5-all');
      var n = document.createElement('button'); n.type = 'button'; n.className = 'p5-next'; n.textContent = 'Next step';
      n.addEventListener('click', function (e) { e.stopPropagation(); go(x.all); });
      el.appendChild(n);
    }
    el.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('.proto-hot')) return;
      if (x.all) go(x.all); else el.querySelectorAll('.proto-hot').forEach(flash);
    });
    scroller.appendChild(el);
    if (x.nav) {
      var nav = document.createElement('div'); nav.className = 'p5-nav';
      nav.style.backgroundImage = 'url("' + url(id + '-nav') + '")';
      nav.addEventListener('click', function () { el.querySelectorAll('.proto-hot').forEach(flash); });
      // the navigation is a layer on top of the page, so hand wheel scrolling over it to the page
      nav.addEventListener('wheel', function (e) {
        var before = scroller.scrollTop; scroller.scrollTop += e.deltaY;
        if (scroller.scrollTop !== before) e.preventDefault();
      }, { passive: false });
      root.appendChild(nav); navs[id] = nav;
    }
    screens[id] = { el: el, imgs: imgs, list: list, loaded: false, ready: false };
  });

  var reset = document.createElement('button');
  reset.type = 'button'; reset.className = 'p3-reset'; reset.textContent = 'Reset Prototype';
  reset.addEventListener('click', function () { go(START, true); });
  root.appendChild(reset);

  function load(id) {
    var s = screens[id];
    if (!s || s.loaded) return;
    s.loaded = true;
    s.imgs.forEach(function (im) { im.src = im.getAttribute('data-src'); });
  }

  // a screen is only swapped in once its pictures are decoded, so the viewport never shows a blank frame in between
  var current = null, pending = null, listTop = 0;
  function go(id, restart) {
    if (!S[id]) return;
    var s = screens[id];
    load(id);
    if (restart) listTop = 0;
    var done = function () { if (pending !== id) return; pending = null; s.ready = true; show(id); };
    pending = id;
    if (s.ready) { done(); return; }
    Promise.all(s.imgs.map(function (im) { return im.decode ? im.decode() : null; })).then(done, done);
    setTimeout(done, 2500);               // safety net for browsers that never settle decode() off screen
  }
  function show(id) {
    if (current && screens[current].list) listTop = screens[current].list.scrollTop;
    Object.keys(screens).forEach(function (k) { screens[k].el.classList.toggle('is-active', k === id); });
    Object.keys(navs).forEach(function (k) { navs[k].classList.toggle('is-active', k === id); });
    scroller.scrollTop = 0;
    if (screens[id].list) screens[id].list.scrollTop = listTop;   // the ticket list stays where you left it
    root.classList.toggle('is-end', !!(S[id][2] && S[id][2].end));
    current = id;
    root.setAttribute('data-current', id);
    load(id);
    S[id][1].forEach(function (h) { load(h[4]); });
    if (S[id][2] && S[id][2].all) load(S[id][2].all);
  }

  function sizeVars() { root.style.setProperty('--p3-w', root.clientWidth + 'px'); }
  window.addEventListener('resize', sizeVars);
  if (window.ResizeObserver) new ResizeObserver(sizeVars).observe(root);
  sizeVars();

  // press R to restart (only while the prototype is on screen, never with a modifier or while typing)
  document.addEventListener('keydown', function (e) {
    if ((e.key !== 'r' && e.key !== 'R') || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
    var t = e.target && e.target.tagName;
    if (t === 'INPUT' || t === 'TEXTAREA' || t === 'SELECT' || (e.target && e.target.isContentEditable)) return;
    var r = root.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) return;
    go(START, true);
  });

  // review aids: ?hotspots outlines every clickable area, ?screen=p20 opens a screen directly
  var q = new URLSearchParams(location.search);
  if (q.has('hotspots')) root.classList.add('p3-debug');
  var first = S[q.get('screen')] ? q.get('screen') : START;
  var started = false;
  function start() {
    if (started) return; started = true;
    go(first, true);
    // fetch the other screens in the background so each click shows its screen instantly
    Object.keys(S).forEach(function (id, i) { setTimeout(function () { load(id); }, 600 + i * 150); });
  }
  // wait until the prototype is nearly on screen before downloading anything
  if (window.IntersectionObserver && !q.has('screen')) {
    new IntersectionObserver(function (es, ob) {
      if (es.some(function (e) { return e.isIntersecting; })) { ob.disconnect(); start(); }
    }, { rootMargin: '800px' }).observe(root);
  } else start();
  window.proto5 = { go: function (id) { start(); go(id); }, screens: S };
})();
