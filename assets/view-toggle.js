// The top-bar switch. In the Prototype view the prototype moves up into the banner and the story is hidden.
(function () {
  var band = document.querySelector('.band'), proto = document.getElementById('interactive-prototype');
  var tabs = document.querySelectorAll('.view-toggle button');
  if (!band || !proto || !tabs.length) return;
  var home = proto.parentNode, after = proto.nextSibling, slot = proto.querySelector('.p3-slot');
  var refitting = false;
  function fit() {
    if (!document.documentElement.classList.contains('is-proto-view')) { slot.style.width = ''; return; }
    // as large as the window allows, keeping the prototype's own shape
    var r = getComputedStyle(slot).aspectRatio.split('/'), ratio = parseFloat(r[0]) / parseFloat(r[1] || 1);
    var width = Math.min(1140, document.documentElement.clientWidth - (window.innerWidth > 900 ? 120 : 48), (window.innerHeight - 64 - 160) * ratio);
    slot.style.width = Math.max(280, width) + 'px';
  }
  function refit() {   // the prototypes measure themselves on resize, so tell them after the width changes
    fit();
    refitting = true;
    window.dispatchEvent(new Event('resize'));
    refitting = false;
  }
  function set(view) {
    var p = view === 'prototype';
    if (p) band.appendChild(proto); else home.insertBefore(proto, after);
    document.documentElement.classList.toggle('is-proto-view', p);
    tabs.forEach(function (t) { t.setAttribute('aria-selected', t.dataset.view === view); });
    refit();
    window.scrollTo({ top: 0, behavior: 'instant' });
    var base = location.pathname.replace(/-prototype(\.html)?$/, '$1');
    history.replaceState(null, '', (p ? base.replace(/(\.html)?$/, '-prototype$1') : base) + location.search);
  }
  tabs.forEach(function (t) { t.addEventListener('click', function () { set(t.dataset.view); }); });
  window.addEventListener('resize', function () { if (!refitting) refit(); });
  if (location.hash === '#prototype' || /-prototype(\.html)?$/.test(location.pathname)) set('prototype');
})();
