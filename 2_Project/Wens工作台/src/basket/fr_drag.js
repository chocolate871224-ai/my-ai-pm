/* ---------- 12/5 冷凍庫清單「拖曳排序」 (her spec: Drag to Reorder) ----------
   Each row: ⠿ handle on the left (already there), order number on the right (new, dr-n).
   Press a row (mouse: anywhere on it; finger: on ⠿) → it lifts (a little bigger, deeper shadow, accent outline) and moves up/down only.
   Target index from where its middle is (rows are about one row-height apart); the rows it passes glide up or down to make room.
   Let go → it springs into its new slot (back-out), then the order is saved and every number follows the new order.
   No extra library: transforms + Web Animations, same easing idea as GSAP back.out. Replaces the old ghost-clone drag for this list only;
   cards coming in from 待取貨 still use the old drag (that's how you put them away). */
var dr = null, drSkip = 0;
function drList() { return document.querySelector('.col.st-fridge .grp') }
function drRows(g) { return [].slice.call(g.querySelectorAll(':scope > .bcard')).filter(function (c) { return c.offsetHeight }) }
function drNum() {
  var g = drList(); if (!g) return;
  drRows(g).forEach(function (c, i) {
    var n = c.querySelector('.dr-n'); if (!n) { n = document.createElement('span'); n.className = 'dr-n'; n.setAttribute('aria-hidden', 'true'); c.appendChild(n) }
    n.textContent = i + 1; c.classList.add('dr-row');
  });
}
var _drRender = render; render = function () { var r = _drRender.apply(this, arguments); try { drNum() } catch (_) {} return r };
function drScroller(g) { var b = g.closest('.col-body'); return b && b.scrollHeight > b.clientHeight + 2 && getComputedStyle(b).overflowY !== 'visible' ? b : null }
function drScrollY() { return (dr.sc ? dr.sc.scrollTop : 0) + window.scrollY }
document.addEventListener('pointerdown', function (e) {
  var c = e.target.closest('.bcard'), g = drList();
  if (!c || !g || c.parentNode !== g || c.classList.contains('picking') || e.button > 0 || e.target.closest('button,a,input')) return;
  if (e.pointerType !== 'mouse' && !e.target.closest('.grip')) return;
  e.stopPropagation();                       // the old drag (page listener) stays out of this list
  if (e.pointerType !== 'mouse') e.preventDefault();
  dr = {el: c, g: g, id: c.dataset.id, x: e.clientX, y: e.clientY, py: e.clientY, on: false, pid: e.pointerId, touch: e.pointerType !== 'mouse'};
  if (dr.touch) drStart();
}, true);
function drStart() {
  var rows = drRows(dr.g), from = rows.indexOf(dr.el);
  dr.rows = rows; dr.from = dr.to = from; dr.sc = drScroller(dr.g); dr.sy0 = drScrollY();
  dr.top = rows.map(function (r) { return r.offsetTop }); dr.h = rows.map(function (r) { return r.offsetHeight });
  var gap = rows.length > 1 ? dr.top[1] - dr.top[0] - dr.h[0] : 8; dr.gap = gap; dr.pitch = dr.h[from] + gap;
  dr.on = true; dr.dy = 0;
  rows.forEach(function (r) { if (r !== dr.el) r.classList.add('dr-shift') });
  dr.el.classList.add('dr-lift'); document.body.classList.add('dr-busy');
  try { dr.el.setPointerCapture(dr.pid) } catch (_) {}
  if (navigator.vibrate && dr.touch) try { navigator.vibrate(8) } catch (_) {}
  drFrame();
}
function drPos() {
  var n = dr.rows.length, mid = dr.top[dr.from] + dr.dy + dr.h[dr.from] / 2, to = 0;
  for (var i = 0; i < n; i++) if (i !== dr.from && mid > dr.top[i] + dr.h[i] / 2) to++;   // ≈ (y ÷ row height), robust to uneven rows
  return Math.max(0, Math.min(n - 1, to));
}
function drLay() {
  dr.rows.forEach(function (r, i) {
    if (r === dr.el) return; var s = 0;
    if (dr.from < dr.to && i > dr.from && i <= dr.to) s = -dr.pitch;
    else if (dr.to < dr.from && i >= dr.to && i < dr.from) s = dr.pitch;
    r.style.transform = s ? 'translateY(' + s + 'px)' : '';
    var k = i; if (s < 0) k = i - 1; else if (s > 0) k = i + 1; if (i === dr.from) k = dr.to;
    var nn = r.querySelector('.dr-n'); if (nn) nn.textContent = k + 1;
  });
  var m = dr.el.querySelector('.dr-n'); if (m) m.textContent = dr.to + 1;
}
function drFrame() {
  if (!dr || !dr.on) return;
  dr.dy = dr.py - dr.y + drScrollY() - dr.sy0;
  var lo = -dr.top[dr.from], hi = dr.top[dr.rows.length - 1] + dr.h[dr.rows.length - 1] - dr.top[dr.from] - dr.h[dr.from];
  dr.dy = Math.max(lo - 12, Math.min(hi + 12, dr.dy));
  dr.el.style.transform = 'translateY(' + dr.dy + 'px) scale(1.03)';
  var to = drPos(); if (to !== dr.to) { dr.to = to; drLay() }
  // edge auto-scroll (page on the phone, the column on a desktop)
  var v = 0, top = dr.sc ? dr.sc.getBoundingClientRect().top : 70, bot = dr.sc ? dr.sc.getBoundingClientRect().bottom : innerHeight - 110;
  if (dr.py < top + 48) v = -Math.ceil((top + 48 - dr.py) / 6); else if (dr.py > bot - 48) v = Math.ceil((dr.py - bot + 48) / 6);
  if (v) { if (dr.sc) dr.sc.scrollTop += v; else window.scrollBy(0, v) }
  dr.raf = v ? requestAnimationFrame(drFrame) : 0;
}
document.addEventListener('pointermove', function (e) {
  if (!dr || e.pointerId !== dr.pid) return;
  if (!dr.on) { if (Math.abs(e.clientY - dr.y) + Math.abs(e.clientX - dr.x) < 6) return; drStart() }
  e.preventDefault(); dr.py = e.clientY; if (!dr.raf) drFrame();
}, {passive: false});
function drEnd(e, cancel) {
  if (!dr || (e && e.pointerId !== dr.pid)) return; var d = dr; dr = null;
  if (d.raf) cancelAnimationFrame(d.raf);
  if (!d.on) return;
  drSkip = Date.now(); document.body.classList.remove('dr-busy');
  var to = cancel ? d.from : d.to, y = 0;
  if (to > d.from) for (var i = d.from + 1; i <= to; i++) y += d.h[i] + d.gap;
  else for (var j = to; j < d.from; j++) y -= d.h[j] + d.gap;
  var fin = function () {
    d.rows.forEach(function (r) { r.style.transform = ''; r.classList.remove('dr-shift', 'dr-lift', 'dr-drop') });
    if (to === d.from) { drNum(); return }
    var it = byId(d.id), ids = d.rows.map(function (r) { return r.dataset.id }); ids.splice(d.from, 1); ids.splice(to, 0, d.id);
    if (!it) { render(); return }
    snap('排順序 ' + it.name);
    if (to < ids.length - 1) place(it, ids[to + 1], true); else place(it, ids[to - 1], false);
    render();
  };
  d.el.classList.add('dr-drop');
  if (reduceMotion || !d.el.animate) { fin(); return }
  var a = d.el.animate([{transform: 'translateY(' + d.dy + 'px) scale(1.03)'}, {transform: 'translateY(' + y + 'px) scale(1)'}],
    {duration: 420, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'forwards'});  // back.out
  d.el.style.transform = 'translateY(' + y + 'px)';
  a.onfinish = function () { fin(); try { a.cancel() } catch (_) {} };
}
document.addEventListener('pointerup', function (e) { drEnd(e, false) }, true);
document.addEventListener('pointercancel', function (e) { drEnd(e, true) }, true);
// a drag isn't a tap: don't open the row that was dragged
addEventListener('click', function (e) { if (Date.now() - drSkip < 400 && e.target.closest('.bcard')) { e.preventDefault(); e.stopPropagation() } }, true);
