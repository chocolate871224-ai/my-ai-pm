/* ---------- 12/5 工作日誌: each week is a dropdown (her spec: Dropdown Reveal) ----------
   Tap the week bar → the arrow flips 180°, the panel opens from its top edge with a little bounce (scaleY .6 → 1, fade in),
   and the days slide down one after another (0.05s apart). Tap again → it folds away. This week (or the newest week) starts open;
   what she opens/closes is remembered while the page is open. */
var WK_OPEN = {};
function wkIsOpen(wk, days) {
  if (WK_OPEN[wk] != null) return WK_OPEN[wk];
  var thisW = wlWeekKey(isoD(TODAY)), has = days.some(function (x) { return wlWeekKey(x.d) === thisW });
  return has ? wk === thisW : days.length && wk === wlWeekKey(days[0].d);
}
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('[data-wkt]'); if (!b) return;
  var box = b.closest('.wkf'), wk = b.dataset.wkt, open = !box.classList.contains('open');
  WK_OPEN[wk] = open; b.setAttribute('aria-expanded', String(open));
  box.classList.remove('wkf-closing');
  if (open) { box.classList.add('open', 'wkf-opening'); var op = box.querySelector('.wkf-panel'), fin = function (ev) { if (ev && ev.target !== op) return; box.classList.remove('wkf-opening'); op.removeEventListener('animationend', fin) }; op.addEventListener('animationend', fin); setTimeout(function () { fin() }, 900); return }
  if (reduceMotion) { box.classList.remove('open'); return }
  box.classList.add('wkf-closing');
  var p = box.querySelector('.wkf-panel'), done = function () { box.classList.remove('open', 'wkf-closing'); p.removeEventListener('animationend', done) };
  p.addEventListener('animationend', done); setTimeout(done, 400);
});
