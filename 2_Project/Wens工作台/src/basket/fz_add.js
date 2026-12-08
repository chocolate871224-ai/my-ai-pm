/* ---------- 12/4 冷凍庫「＋加入」 (approved 12/4, mockup RafRNLW5xbBVLZdrd1uLyp; v2 same day after her notes) ----------
   Bagels someone gave her go straight into the freezer, no order.
   v2: the button is the same component as 「＋訂單」 (same class, same text pattern, same size; only an invisible bigger
   tap area on the phone), and the form pops up in the middle like the 心得 card (same .rv card, outline, shadow,
   centred on the phone) instead of the side drawer; 分類 uses the same picture buttons as the 心得 editor.
   Fields: 品名 (required) · 店家 (optional, shop picker) · 分類 (guessed while typing; default = most common in the
   freezer) · 幾顆 (0.5 steps) · 放哪 (default = the freezer on screen) · 「＋ 再加一樣」.
   Saved like pasted freezer rows: order none, added = today. */
var fz = null;
function fzClean(s) { return String(s || '').replace(/<[^>]*>/g, ' ').replace(/https?:\/\/\S+/g, ' ').replace(/\s+/g, ' ').trim() }
function fzTopCat() {
  var n = {}; items.forEach(function (it) { if (it.status === 'fridge') n[it.cat] = (n[it.cat] || 0) + (+it.qty || 0) });
  var best = (CATS[0] || {}).id; Object.keys(n).forEach(function (k) { if (cat(k).id === k && (n[best] == null || n[k] > n[best])) best = k });
  return best;
}
function fzRow() { return {name: '', brand: '', cat: fzTopCat(), qty: 1, set: false} }
function fzSync() {
  if (!fz || !fx) return;
  [].forEach.call(fx.querySelectorAll('[data-fzk]'), function (el) { var r = fz.rows[+el.dataset.fzr]; if (r) r[el.dataset.fzk] = el.value });
}
function fzCard() {
  var brands = {}; items.forEach(function (it) { if (it.brand && it.brand !== '未填') brands[it.brand] = 1 });
  var h = '<div class="nr-top"><span class="fz-ttl"><span aria-hidden="true">🎁</span> 加進冷凍庫</span>' +
    '<button type="button" class="nr-ic" data-fzx aria-label="關閉" title="關閉">✕</button></div>' +
    '<p class="fz-sub">別人送的，直接放進冷凍庫，不用建訂單。</p>' +
    '<datalist id="brandList">' + Object.keys(brands).map(function (b) { return '<option value="' + esc(b) + '">' }).join('') + '</datalist>';
  fz.rows.forEach(function (r, i) {
    h += '<section class="fz-row' + (i ? ' nr-blk' : '') + '">' +
      (fz.rows.length > 1 ? '<div class="fz-rh"><h3>第 ' + (i + 1) + ' 樣</h3><button type="button" class="fz-drop" data-fzdrop="' + i + '">移除</button></div>' : '') +
      '<label class="fz-f"><h3>品名</h3><input data-fzr="' + i + '" data-fzk="name" value="' + esc(r.name) + '" placeholder="必填" autocomplete="off"></label>' +
      '<label class="fz-f"><h3>店家</h3>' + inPick('shop', 'data-fzr="' + i + '" data-fzk="brand"', r.brand, '不知道可以空著') + '</label>' +
      '<div class="rv-cat fz-f"><h3>分類</h3><div class="rv-cats fz-cats" role="group" aria-label="分類">' + CATS.map(function (c) {
        return '<button type="button" data-fzcat="' + i + '|' + c.id + '" aria-pressed="' + (r.cat === c.id) + '"><span class="nb-pi">' + catIco(c) + '</span>' + esc(c.label) + '</button>' }).join('') + '</div></div>' +
      '<div class="fz-f"><h3>幾顆</h3><div class="fz-step"><button type="button" data-fzstep="' + i + '|-1" aria-label="少一顆">－</button><input type="number" inputmode="decimal" step="0.5" min="0.5" data-fzr="' + i + '" data-fzk="qty" value="' + esc(String(r.qty)) + '" aria-label="幾顆"><button type="button" data-fzstep="' + i + '|1" aria-label="多一顆">＋</button></div></div>' +
      '</section>';
  });
  h += '<button type="button" class="fz-more" data-fzmore>＋ 再加一樣</button>';
  h += '<div class="rv-cat fz-f"><h3>放哪個冷凍庫</h3><div class="rv-cats fz-home" role="group" aria-label="放哪個冷凍庫">' + HOMES.map(function (k) {
    return '<button type="button" data-fzhome="' + k + '" aria-pressed="' + (fz.home === k) + '">' + k + '</button>' }).join('') + '</div></div>';
  if (fz.err) h += '<p class="fz-err" role="alert">' + esc(fz.err) + '</p>';
  return h + '<div class="rv-foot"><button type="button" class="pill" data-fzx>取消</button><button type="button" class="pill save" data-fzsave>放進冷凍庫</button></div>';
}
function fzDraw(focus) {
  var card = fx && fx.querySelector('.rv.fz-rv'); if (!card) return;
  var top = card.scrollTop; card.innerHTML = fzCard(); card.scrollTop = top;
  if (focus) { var el = card.querySelector(focus); if (el) el.focus() }
}
function fzStart() {
  fz = {home: here, rows: [fzRow()], err: ''};
  fxOpen('<div class="fx-scrim" data-fzx></div><div class="rv fz-rv" role="dialog" aria-label="加進冷凍庫"></div>');
  fzDraw('[data-fzk="name"]');
  var box = fx;
  box.addEventListener('click', function (e) {
    var t = e.target.closest('[data-fzx],[data-fzcat],[data-fzhome],[data-fzmore],[data-fzdrop],[data-fzsave],[data-fzstep]'); if (!t) return;
    e.preventDefault(); fzSync();
    if (t.hasAttribute('data-fzx')) { fz = null; fxClose(); return }
    if (t.dataset.fzcat) { var p = t.dataset.fzcat.split('|'), r = fz.rows[+p[0]]; r.cat = p[1]; r.set = true;
      [].forEach.call(t.parentNode.children, function (b) { b.setAttribute('aria-pressed', String(b === t)) }); return }
    if (t.dataset.fzhome) { fz.home = t.dataset.fzhome; [].forEach.call(t.parentNode.children, function (b) { b.setAttribute('aria-pressed', String(b === t)) }); return }
    if (t.hasAttribute('data-fzmore')) { var last = fz.rows[fz.rows.length - 1], nr = fzRow(); nr.brand = last.brand; fz.rows.push(nr); fz.err = '';
      fzDraw('[data-fzr="' + (fz.rows.length - 1) + '"][data-fzk="name"]'); var c = box.querySelector('.rv.fz-rv'), s = c && c.querySelectorAll('.fz-row'); if (s && s.length) s[s.length - 1].scrollIntoView({block: 'nearest'}); return }
    /* 12/9 (approved): 幾顆 as － n ＋, one tap a bagel, never below half */
    if (t.dataset.fzstep) { var q = t.dataset.fzstep.split('|'), rq = fz.rows[+q[0]]; rq.qty = Math.max(0.5, (+rq.qty || 0) + (+q[1])); t.parentNode.querySelector('input').value = rq.qty; return }
    if (t.dataset.fzdrop) { fz.rows.splice(+t.dataset.fzdrop, 1); fzDraw(); return }
    if (t.hasAttribute('data-fzsave')) fzSave();
  });
  /* guess the 分類 from the name while she types, until she picks one herself */
  box.addEventListener('input', function (e) {
    var el = e.target; if (!fz || !el.matches('[data-fzk="name"]')) return;
    var r = fz.rows[+el.dataset.fzr]; if (!r) return; r.name = el.value; if (r.set || !el.value.trim()) return;
    var nm = norm(el.value), prev = items.filter(function (it) { return norm(it.name) === nm })[0];
    var g = guessCat(el.value, '', prev || null); if (!g || !g.cat || (g.guess && !prev)) return; r.cat = g.cat;
    var row = el.closest('.fz-row'), bx = row && row.querySelector('.fz-cats');
    if (bx) [].forEach.call(bx.children, function (b) { b.setAttribute('aria-pressed', String(b.dataset.fzcat === el.dataset.fzr + '|' + g.cat)) });
  });
  box.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !bpEl) { fz = null; fxClose(); return }
    if (e.key === 'Enter' && e.target.matches('input') && !bpEl) { e.preventDefault(); fzSave() }
  });
}
function fzSave() {
  fzSync();
  var rows = fz.rows.filter(function (r) { return r.name.trim() });
  if (!rows.length) { fz.err = '至少填一個品名。'; fzDraw('[data-fzk="name"]'); return }
  if (rows.some(function (r) { return !(+r.qty > 0) })) { fz.err = '幾顆要大於 0。'; fzDraw(); return }
  snap('加進冷凍庫 ' + rows.length + ' 樣');
  var day = isoD(TODAY), home = fz.home;
  rows.forEach(function (r) {
    var c = r.cat || fzTopCat(), b = fzClean(r.brand);
    items.push({id: nid('i'), name: r.name.trim(), qty: +r.qty, cat: c, unit: c === 'slice' ? '顆' : '', guess: false, brand: b || '未填', status: 'fridge', order: null, home: home, price: 0, added: day});
  });
  fz = null; fxClose();
  if (here !== home) here = home;
  render(); toast('🧊 ' + rows.map(function (r) { return r.name.trim() }).join('、') + ' 放進' + home + '冷凍庫了', true);
}
document.addEventListener('click', function (e) { if (e.target.closest('[data-fzadd]')) { e.preventDefault(); fzStart() } });
/* the button on the freezer column: same component as 「＋訂單」 */
var _fzRender = render; render = function () {
  var r = _fzRender.apply(this, arguments);
  var h = document.querySelector('.col.st-fridge .col-h');
  if (h && !h.querySelector('[data-fzadd]')) { var b = document.createElement('button'); b.type = 'button'; b.className = 'mini addord fz-add'; b.setAttribute('data-fzadd', ''); b.setAttribute('aria-label', '加進冷凍庫'); b.textContent = '＋加入'; h.insertBefore(b, h.querySelector('.cnt')) }
  return r;
};
