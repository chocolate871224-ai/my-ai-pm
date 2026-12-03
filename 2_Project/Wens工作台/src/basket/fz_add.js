/* ---------- 12/4 冷凍庫「＋ 加入」 (approved 12/4, mockup RafRNLW5xbBVLZdrd1uLyp) ----------
   Bagels someone gave her go straight into the freezer, no order: a small sheet in the same drawer as 進貨單 with
   品名 (required) · 店家 (optional, shop picker) · 分類 (guessed while typing, default = the most common one in the freezer)
   · 幾顆 (0.5 steps) · 放哪 (default = the freezer she is looking at), several rows with 「＋ 再加一樣」.
   Saved like the pasted list does for freezer rows: order none, added = today. */
var fzOn = false, fz = null;
function fzTopCat() {
  var n = {}; items.forEach(function (it) { if (it.status === 'fridge') n[it.cat] = (n[it.cat] || 0) + (+it.qty || 0) });
  var best = (CATS[0] || {}).id; Object.keys(n).forEach(function (k) { if (cat(k) && cat(k).id === k && (n[best] == null || n[k] > n[best])) best = k });
  return best;
}
function fzClean(s) { return String(s || '').replace(/<[^>]*>/g, ' ').replace(/https?:\/\/\S+/g, ' ').replace(/\s+/g, ' ').trim() }
function fzRow() { return {name: '', brand: '', cat: fzTopCat(), qty: 1, set: false} }
function fzStart() { fz = {home: here, rows: [fzRow()], err: ''}; fzOn = true; showForm = true; render(); setTimeout(function () { var i = document.querySelector('#fzForm [data-fzk="name"]'); if (i) i.focus() }, 60) }
function fzSync() {
  if (!fz) return;
  [].forEach.call(document.querySelectorAll('#fzForm [data-fzk]'), function (el) { var r = fz.rows[+el.dataset.fzr]; if (r) r[el.dataset.fzk] = el.value });
  var h = document.querySelector('#fzForm [data-fzhome]'); if (h) fz.home = h.value;
}
function fzHTML() {
  var h = '<form class="panel fz-form" id="fzForm" novalidate><div class="drawer-h"><h2><span class="e" aria-hidden="true">🎁</span> 加進冷凍庫</h2><button type="button" class="icon-x" data-act="form" aria-label="關閉">✕</button></div>' +
    '<p class="fz-sub">別人送的、自己買回來的，直接放進冷凍庫，不用建訂單。</p>';
  var brands = {}; items.forEach(function (it) { if (it.brand && it.brand !== '未填') brands[it.brand] = 1 });
  h += '<datalist id="brandList">' + Object.keys(brands).map(function (b) { return '<option value="' + esc(b) + '">' }).join('') + '</datalist>';
  fz.rows.forEach(function (r, i) {
    h += '<div class="frow fz-row">' +
      '<input class="full" data-fzr="' + i + '" data-fzk="name" placeholder="品名" value="' + esc(r.name) + '" aria-label="品名" autocomplete="off">' +
      inPick('shop', 'class="full" data-fzr="' + i + '" data-fzk="brand" aria-label="店家"', r.brand, '店家（不知道可以空著）') +
      '<span class="flabel full">分類</span><div class="seg4 full fz-cats" role="group" aria-label="分類">' + CATS.map(function (c) {
        return '<button type="button" data-fzcat="' + i + '|' + c.id + '" aria-pressed="' + (r.cat === c.id) + '"><span class="e" aria-hidden="true">' + c.emoji + '</span>' + esc(c.label) + '</button>' }).join('') + '</div>' +
      '<label><span class="flabel">幾顆</span><input type="number" inputmode="decimal" step="0.5" min="0.5" data-fzr="' + i + '" data-fzk="qty" value="' + esc(String(r.qty)) + '"></label>' +
      (i === 0 ? '<label><span class="flabel">放哪</span><select data-fzhome>' + HOMES.map(function (k) { return '<option' + (fz.home === k ? ' selected' : '') + '>' + k + '</option>' }).join('') + '</select></label>' : '<span></span>') +
      (fz.rows.length > 1 ? '<button type="button" class="linkbtn drop full" data-fzdrop="' + i + '">移除這樣</button>' : '') + '</div>';
  });
  h += '<button type="button" class="linkbtn" data-fzmore>＋ 再加一樣</button>';
  if (fz.err) h += '<p class="fz-err" role="alert">' + esc(fz.err) + '</p>';
  return h + '<button type="button" class="btn primary big freeze" data-fzsave><span class="e" aria-hidden="true">🧊</span> 放進冷凍庫</button></form>';
}
var _fzForm = formHTML; formHTML = function () { return fzOn && fz ? fzHTML() : _fzForm.apply(this, arguments) };
function fzSave() {
  fzSync();
  var rows = fz.rows.filter(function (r) { return r.name.trim() });
  if (!rows.length) { fz.err = '至少填一個品名。'; render(); var i = document.querySelector('#fzForm [data-fzk="name"]'); if (i) i.focus(); return }
  if (rows.some(function (r) { return !(+r.qty > 0) })) { fz.err = '幾顆要大於 0。'; render(); return }
  snap('加進冷凍庫 ' + rows.length + ' 樣');
  var day = isoD(TODAY), n = 0;
  rows.forEach(function (r) {
    var c = r.cat || fzTopCat(), b = fzClean(r.brand);
    items.push({id: nid('i'), name: r.name.trim(), qty: +r.qty, cat: c, unit: c === 'slice' ? '顆' : '', guess: false, brand: b || '未填', status: 'fridge', order: null, home: fz.home, price: 0, added: day});
    n += +r.qty;
  });
  var home = fz.home; fzOn = false; fz = null; showForm = false;
  if (here !== home) here = home;
  render(); toast('🧊 ' + rows.map(function (r) { return r.name.trim() }).join('、') + ' 放進' + home + '冷凍庫了', true);
}
document.addEventListener('click', function (e) {
  var t = e.target.closest('[data-fzadd],[data-fzcat],[data-fzmore],[data-fzdrop],[data-fzsave],#fzForm [data-act="form"],.drawer-scrim[data-act="form"]');
  if (!t) return;
  if (t.hasAttribute('data-fzadd')) { e.preventDefault(); fzStart(); return }
  if (!fzOn) return;
  if (t.matches('[data-act="form"]')) { fzOn = false; fz = null; return }   // base handler closes the drawer
  e.preventDefault(); e.stopPropagation(); fzSync();
  if (t.dataset.fzcat) { var p = t.dataset.fzcat.split('|'), r = fz.rows[+p[0]]; r.cat = p[1]; r.set = true;
    [].forEach.call(t.parentNode.children, function (b) { b.setAttribute('aria-pressed', String(b === t)) }); return }
  if (t.hasAttribute('data-fzmore')) { var last = fz.rows[fz.rows.length - 1], nr = fzRow(); nr.brand = last.brand; fz.rows.push(nr); fz.err = ''; render();
    var ins = document.querySelectorAll('#fzForm [data-fzk="name"]'); if (ins.length) ins[ins.length - 1].focus(); return }
  if (t.dataset.fzdrop) { fz.rows.splice(+t.dataset.fzdrop, 1); render(); return }
  if (t.hasAttribute('data-fzsave')) fzSave();
}, true);
/* guess the 分類 from the name while she types, until she picks one herself */
document.addEventListener('input', function (e) {
  var el = e.target; if (!fzOn || !fz || !el.matches || !el.matches('#fzForm [data-fzk="name"]')) return;
  var r = fz.rows[+el.dataset.fzr]; if (!r) return; r.name = el.value; if (r.set || !el.value.trim()) return;
  var nm = norm(el.value), prev = items.filter(function (it) { return norm(it.name) === nm })[0];
  var g = guessCat(el.value, '', prev || null); if (!g || !g.cat || (g.guess && !prev)) return; r.cat = g.cat;
  var box = el.parentNode.querySelector('.fz-cats'); if (box) [].forEach.call(box.children, function (b) { b.setAttribute('aria-pressed', String(b.dataset.fzcat === el.dataset.fzr + '|' + g.cat)) });
});
document.addEventListener('keydown', function (e) { if (fzOn && e.key === 'Enter' && e.target.matches && e.target.matches('#fzForm input')) { e.preventDefault(); fzSave() } });
/* the button on the freezer column */
var _fzRender = render; render = function () {
  var r = _fzRender.apply(this, arguments);
  var h = document.querySelector('.col.st-fridge .col-h');
  if (h && !h.querySelector('[data-fzadd]')) { var b = document.createElement('button'); b.type = 'button'; b.className = 'mini addord fz-add'; b.setAttribute('data-fzadd', ''); b.textContent = '＋ 加入'; h.insertBefore(b, h.querySelector('.cnt')) }
  return r;
};
