/* ---------- 12/6 心得合併回購 (her ask: 「有些是我吃過的品項我再回購，心得呈現想要合併一起，並標注日期」) ----------
   In the 心得 notebook, every time she ate the same thing (same name + same shop) becomes ONE row instead of one row per time.
   The row keeps the look of a normal row (logo, name, shop, stars, 會想補貨…) using the newest time; under it each time is a
   dated line, newest first: 「12/6 · 半顆 ★4」 + that time's note (or ✎ 寫幾句心得). Tapping a line opens that time's review
   sheet (the page's own [data-review] handler); tapping the row itself opens the newest. Things eaten once look exactly as before.
   Search / 只看 filters still apply: a product shows when any of its times match, and only the matching times are listed. */
function nmKey(e) { return nbName(e.n).replace(/\s+/g, '') + '|' + nlShop(e.b) }
var NM_GRP = null; // product key → visible entries (newest first) for the render in progress
var _nmHTML = notebookHTML;
notebookHTML = function () {
  var q = nbQ.trim().toLowerCase(); NM_GRP = {};
  eaten.forEach(function (e, i) {
    if (e.gift) return;
    if (nbPick !== 'all' && nbKey(e) !== nbPick) return;
    if (q && (e.n + e.b + (e.note || '')).toLowerCase().indexOf(q) < 0) return;
    var k = nmKey(e); (NM_GRP[k] = NM_GRP[k] || []).push({e: e, i: i});
  });
  Object.keys(NM_GRP).forEach(function (k) { NM_GRP[k].sort(function (a, b) { return eKey(b.e) - eKey(a.e) || a.i - b.i }) });
  try { return _nmHTML.apply(this, arguments) } finally { NM_GRP = null }
};
function nmStars(r) { r = +r || 0; return r ? '<span class="nm-st" aria-label="' + fmt(r) + ' 顆星">★' + fmt(r) + '</span>' : '' }
var _nmRow = nlRow;
nlRow = function (x) {
  var g = NM_GRP && NM_GRP[nmKey(x.e)];
  if (!g || g.length < 2) return _nmRow(x);
  if (g[0].i !== x.i) return ''; // the newest time draws the whole product; the other times are lines inside it
  var h = _nmRow(x);
  // the row's meta: shop · 吃了 N 次 (instead of one date and one amount)
  var shop = nlShop(x.e.b), meta = [shop, '吃了 ' + g.length + ' 次'].filter(String).join(' · ');
  h = h.replace(/<span class="nl-meta">[^<]*<\/span>/, '<span class="nl-meta">' + esc(meta) + '</span>');
  // replace the single note with the dated lines
  var lines = '<ol class="nm-list" aria-label="每次吃的心得">' + g.map(function (y) {
    var e = y.e, d = /^\d/.test(e.d || '') ? e.d : '';
    return '<li class="nm-li" data-review="' + y.i + '" role="button" tabindex="0" aria-label="' + esc(d + ' 的心得') + '">' +
      '<span class="nm-h"><b>' + esc(d || '沒寫日期') + '</b><span>' + esc(nbAmt(e)) + '</span>' + nmStars(e.r) + '</span>' +
      (e.note ? '<span class="nm-n">' + esc(e.note) + '</span>' : '<span class="nm-n nl-empty">✎ 寫幾句心得</span>') + '</li>';
  }).join('') + '</ol>';
  h = h.replace(/<p class="nl-note[^"]*">[\s\S]*?<\/p>/, lines);
  return h.replace('class="nl-e', 'class="nl-e nm-e');
};
// keyboard: Enter / Space on a dated line opens that time
document.addEventListener('keydown', function (e) {
  var li = e.target.closest && e.target.closest('.nm-li[data-review]');
  if (li && e.target === li && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); reviewSheet(+li.dataset.review) }
}, true);
