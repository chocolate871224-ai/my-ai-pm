/* ---------- 12/4 心得 prev / next (approved 12/4, mockup JXvrBpZuvXKU7bG6pMyjn6 v2) ----------
   Reading a note, she can move to the previous / next note without closing it.
   Order = the note rows visible in the list behind (current grouping and sort); only notes that open as a
   read view (nrFilled) take part, so moving never drops her into an empty editor.
   Desktop: quiet glass ‹ › buttons outside the card, white with the note's name on hover; ← → keys too
   (the photo viewer keeps ← → while it is open).
   Phone (≤720px): the card sits centred and narrower with a deeper shadow, two card edges peek below it,
   and a horizontal swipe on the card flings it away tilted while the next one rises from the stack.
   A swipe that starts on the photo strip still scrolls the photos; a short swipe springs back. */
var NV_PHONE = window.matchMedia ? matchMedia('(max-width:720px)') : {matches: false};
var NV_SVG = {'-1': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>', '1': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>'};
function nvOrder() {
  var out = [];
  [].forEach.call(document.querySelectorAll('.nl-e[data-review]'), function (r) {
    if (!r.offsetHeight) return; var j = +r.dataset.review;
    if (eaten[j] && nrFilled(eaten[j]) && out.indexOf(j) < 0) out.push(j);
  });
  return out;
}
/* the read-view markup of note j, without opening it (nrRead writes into fx; give it a throwaway box) */
function nvCardHTML(j) {
  var o = fxOpen, keep = fx, keepI = nlRvI, cap = '';
  fxOpen = function (h) { cap = h; fx = document.createElement('div'); return fx };
  try { _nvRead(j) } finally { fxOpen = o; fx = keep; nlRvI = keepI }
  var d = document.createElement('div'); d.innerHTML = cap; var rv = d.querySelector('.rv.nr');
  return rv ? rv.innerHTML : '';
}
function nvOpen(j, from) { nvFrom = from || 0; nrRead(j) }
var nvFrom = 0;
var _nvRead = nrRead; nrRead = function (i) {
  _nvRead.apply(this, arguments);
  if (!fx) return;
  var card = fx.querySelector('.rv.nr'); if (!card) return;
  var ord = nvOrder(), at = ord.indexOf(i);
  if (at < 0) { /* 12/7 opened from an older dated line of a merged row: use that row's place */
    var li = document.querySelector('.nl-e [data-review="' + i + '"]'), row = li && li.closest('.nl-e[data-review]');
    if (row) at = ord.indexOf(+row.dataset.review);
  }
  if (at < 0) return;
  var nb = {'-1': ord[at - 1], '1': ord[at + 1]};
  fx.classList.add('nv-on');
  if (nvFrom) { card.classList.add(nvFrom === 'q' ? 'nv-quiet' : nvFrom > 0 ? 'nv-in-r' : 'nv-in-l'); nvFrom = 0 }
  /* phone: the next / previous card waits beside this one (12/7: was two card edges peeking below) */
  [1].forEach(function (k) { var b = document.createElement('div'); b.className = 'nv-back nv-b' + k; b.setAttribute('aria-hidden', 'true'); fx.insertBefore(b, card) });
  /* desktop: ‹ › beside the card */
  ['-1', '1'].forEach(function (d) {
    var j = nb[d]; if (j == null) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'nv-btn ' + (d < 0 ? 'nv-l' : 'nv-r'); b.dataset.nv = d;
    var nm = nbName(eaten[j].n); b.setAttribute('aria-label', (d < 0 ? '上一篇：' : '下一篇：') + nm);
    b.innerHTML = NV_SVG[d] + '<span class="nv-tip">' + (d < 0 ? '上一篇 · ' : '下一篇 · ') + esc(nm) + '</span>';
    fx.appendChild(b);
  });
  var box = fx;
  function place() {
    if (!box.isConnected) { removeEventListener('resize', place); return }
    var q = card.getBoundingClientRect();
    [].forEach.call(box.querySelectorAll('.nv-btn'), function (b) {
      if (NV_PHONE.matches) { b.style.left = (q.left + q.width / 2 + (b.dataset.nv < 0 ? -64 : 16)) + 'px'; b.style.top = (q.bottom + 16) + 'px' }
      else { b.style.left = (b.dataset.nv < 0 ? q.left - 24 - 48 : q.right + 24) + 'px'; b.style.top = '' }
    });
    [].forEach.call(box.querySelectorAll('.nv-back'), function (b) { b.style.height = card.offsetHeight + 'px' });
  }
  place(); addEventListener('resize', place);
  box.addEventListener('click', function (ev) { var b = ev.target.closest('[data-nv]'); if (!b) return; if (NV_PHONE.matches) slide(b.dataset.nv); else nvOpen(nb[b.dataset.nv], +b.dataset.nv) });
  /* keys */
  function key(ev) {
    if (!box.isConnected) { document.removeEventListener('keydown', key); return }
    if (nrBox || ev.defaultPrevented || ev.altKey || ev.metaKey || ev.ctrlKey) return;
    var t = ev.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    var d = ev.key === 'ArrowLeft' ? '-1' : ev.key === 'ArrowRight' ? '1' : ''; if (!d || nb[d] == null) return;
    ev.preventDefault(); document.removeEventListener('keydown', key); nvOpen(nb[d], +d);
  }
  document.addEventListener('keydown', key);
  /* phone swipe — 12/7 her ask: 「滑動很怪，滑掉就沒了，我要可以左右滑動的」. The card no longer flies off tilted: it moves
     sideways with the finger and the neighbour slides in beside it, like turning a page; let go early and both slide back. */
  var x0 = null, y0 = 0, dx = 0, lock = '', t0 = 0, b1 = box.querySelector('.nv-b1'), shown = '', busy = false, GAP = 16;
  function setT(el, v) { el.style.setProperty('transform', v, 'important') }
  function side(d) { if (nb[d] == null) return; if (shown !== d) { b1.innerHTML = nvCardHTML(nb[d]); b1.classList.add('nv-show'); shown = d } }
  function put(x, anim) {
    var w = card.offsetWidth || 1, tr = anim ? 'transform .3s cubic-bezier(.2,.8,.2,1)' : 'none';
    card.style.transition = b1.style.transition = tr;
    setT(card, 'translate(-50%,-50%) translateX(' + x + 'px)');
    if (shown) setT(b1, 'translate(-50%,-50%) translateX(' + (x + (shown === '1' ? 1 : -1) * (w + GAP)) + 'px)');
  }
  function slide(d) {
    if (busy || nb[d] == null) return; busy = true; side(d);
    if (dx === 0) put(0, false);
    void card.offsetWidth; put((d === '1' ? -1 : 1) * ((card.offsetWidth || 1) + GAP), true);
    setTimeout(function () { busy = false; if (box.isConnected) nvOpen(nb[d], 'q') }, 300);
  }
  card.addEventListener('touchstart', function (ev) {
    if (busy || !NV_PHONE.matches || ev.touches.length !== 1 || ev.target.closest('.nr-strip,button')) { x0 = null; return }
    x0 = ev.touches[0].clientX; y0 = ev.touches[0].clientY; dx = 0; lock = ''; t0 = Date.now();
  }, {passive: true});
  card.addEventListener('touchmove', function (ev) {
    if (x0 === null) return; var mx = ev.touches[0].clientX - x0, my = ev.touches[0].clientY - y0;
    if (!lock) { if (Math.abs(mx) < 8 && Math.abs(my) < 8) return; lock = Math.abs(mx) > Math.abs(my) ? 'x' : 'y' }
    if (lock !== 'x') return;
    if (ev.cancelable) ev.preventDefault();
    var d = mx < 0 ? '1' : '-1'; dx = nb[d] == null ? mx * 0.25 : mx;   // end of the list: a small rubber band
    side(d); put(dx, false);
  }, {passive: false});
  card.addEventListener('touchend', function () {
    if (x0 === null) return; x0 = null; if (lock !== 'x') return;
    var w = card.offsetWidth || 1, d = dx < 0 ? '1' : '-1', fast = Math.abs(dx) > 40 && Date.now() - t0 < 250;
    box._swiped = Date.now();
    if (nb[d] != null && (Math.abs(dx) > w * 0.28 || fast)) slide(d);
    else { put(0, true); dx = 0; setTimeout(function () { if (!busy) { b1.classList.remove('nv-show'); shown = '' } }, 300) }
  });
  box.addEventListener('click', function (ev) { if (box._swiped && Date.now() - box._swiped < 400) { ev.stopPropagation(); ev.preventDefault() } }, true);
};
if (!(window.google && google.script)) window.__nvT = function () { return nvOrder().map(function (j) { return nbName(eaten[j].n) }) };
