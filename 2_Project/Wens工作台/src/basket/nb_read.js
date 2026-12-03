/* ---------- 12/4 心得: open to READ first, ✎ to edit (approved 12/4, mockup P4RyhaPmBmSoExsn6nKuvN) ----------
   A note that has anything filled in opens as a read view:
     photos (a strip of small pictures, swipe for more) → 店家 · 日期 · 吃了多少 with small ✎ ✕ on the right
     → name with the 回購 tag on its right → small stars → 加熱方式 (subheading) → 心得 (subheading, full text).
   ✎ opens the existing editor, which now also has 加熱方式 (free text), several photos (add many at once, ✕ each)
   and a note box that grows with the text. An empty note still opens straight into the editor.
   Photos live in the 照片, 照片2 … 照片6 columns (each one small enough for one sheet cell), so no Drive files.
   The backend says it has those columns with s.cols='v17'; before Code.gs is pasted the extra fields are shown but
   locked with a line saying so, so nothing she types is silently dropped. */
var NR_MAX = 6, NR_OK = !(window.google && google.script && google.script.run);
var _nrImp = importState; importState = function (s) { if (s && (s.cols || (s.eaten || []).some(function (e) { return e && 'heat' in e }))) NR_OK = true; return _nrImp.apply(this, arguments) };
function nrPhotos(e) { if (!e) return []; var a = [e.photo]; for (var k = 2; k <= NR_MAX; k++) a.push(e['photo' + k]); return a.filter(Boolean) }
function nrSetPhotos(e, a) { a = a.slice(0, NR_MAX); e.photo = a[0] || ''; for (var k = 2; k <= NR_MAX; k++) e['photo' + k] = a[k - 1] || '' }
function nrFilled(e) { return !!(e && (e.note || +e.r || e.rebuy || e.heat || nrPhotos(e).length)) }
function nrDate(e) { var d = /^\d/.test(e.d || '') ? e.d : ''; return d }

/* read view */
function nrRead(i) {
  var e = eaten[i]; if (!e) return; nlRvI = i;
  var ph = nrPhotos(e), meta = [nlShop(e.b), nrDate(e), '吃了 ' + nbAmt(e)].filter(String).join(' · ');
  var strip = ph.length ? '<div class="nr-sw"><div class="nr-strip' + (ph.length === 1 ? ' one' : '') + '" aria-label="' + ph.length + ' 張照片">' +
    ph.map(function (u, k) { return '<button type="button" class="nr-pi" data-nrph="' + k + '" aria-label="看第 ' + (k + 1) + ' 張照片"><img src="' + u + '" alt=""></button>' }).join('') +
    '</div>' + (ph.length > 1 ? '<span class="nr-cnt" aria-hidden="true">' + ph.length + ' 張</span>' : '') + '</div>' : '';
  var rb = nlRb(e.rebuy), r = +e.r || 0;
  var h = '<div class="fx-scrim" data-fx="close"></div><div class="rv nr" role="dialog" aria-label="' + esc(nbName(e.n)) + ' 的心得">' + strip +
    '<div class="nr-top"><span class="nr-meta">' + esc(meta) + '</span>' +
    '<button type="button" class="nr-ic" data-nr="edit" aria-label="修改這篇心得" title="修改">✎</button>' +
    '<button type="button" class="nr-ic" data-fx="close" aria-label="關閉" title="關閉">✕</button></div>' +
    '<div class="nr-ttl"><h2>' + esc(nbName(e.n)) + '</h2>' + rb + '</div>' +
    (r ? '<div class="nr-rate">' + nbStars(r) + '<span class="nr-num">' + fmt(r) + '</span></div>' : '<div class="nr-rate"><span class="nb-unr">還沒評分</span></div>') +
    (e.heat ? '<section class="nr-blk"><h3>加熱方式</h3><p>' + esc(e.heat) + '</p></section>' : '') +
    (e.note ? '<section class="nr-blk"><h3>心得</h3><p>' + esc(e.note) + '</p></section>' : '') +
    '</div>';
  fxOpen(h);
  fx.addEventListener('click', function (ev) {
    var p = ev.target.closest('[data-nrph]'); if (p) { nrView(nrPhotos(e), +p.dataset.nrph, nbName(e.n)); return }
    var a = ev.target.closest('[data-nr],[data-fx]'); if (!a) return;
    if (a.dataset.nr === 'edit') { reviewSheet(i, true); return }
    if (a.dataset.fx === 'close') fxClose();
  });
  var x = fx.querySelector('[data-fx="close"].nr-ic'); if (x) x.focus();
}

/* editor additions */
var _nrRs = reviewSheet; reviewSheet = function (i, edit) {
  var e = eaten[i]; if (!edit && nrFilled(e)) { nrRead(i); return }
  _nrRs(i); if (!fx || !e) return;
  var rv = fx.querySelector('.rv'); if (!rv) return; rv.classList.add('nr-edit');
  var pend = nrPhotos(e), heat = e.heat || '';
  var nt = fx.querySelector('#rvNote'), noteBox = nt && nt.parentNode;
  // the note box grows with the text
  if (nt) { var grow = function () { nt.style.height = 'auto'; nt.style.height = Math.max(96, nt.scrollHeight + 2) + 'px' }; nt.addEventListener('input', grow); setTimeout(grow, 0) }
  var lock = NR_OK ? '' : ' disabled';
  var hb = document.createElement('div'); hb.className = 'nr-heat';
  hb.innerHTML = '<h3>加熱方式</h3><input id="rvHeat" type="text" maxlength="200" placeholder="例如:噴水後氣炸鍋 160 度 4 分鐘" value="' + esc(heat) + '">';
  var pb = document.createElement('div'); pb.className = 'nr-phs';
  function drawPh() {
    pb.innerHTML = '<h3>照片 <small>' + pend.length + ' / ' + NR_MAX + '</small></h3><div class="nr-grid">' +
      pend.map(function (u, k) { return '<span class="nr-et"><img src="' + u + '" alt="第 ' + (k + 1) + ' 張照片"><button type="button" data-nrdel="' + k + '" aria-label="拿掉第 ' + (k + 1) + ' 張"' + (NR_OK || k === 0 ? '' : ' disabled') + '>✕</button></span>' }).join('') +
      (pend.length < NR_MAX ? '<label class="nr-add' + (NR_OK || !pend.length ? '' : ' off') + '"><span aria-hidden="true">+</span><small>加照片</small><input type="file" accept="image/*" multiple hidden' + (NR_OK || !pend.length ? '' : ' disabled') + '></label>' : '') + '</div>' +
      (NR_OK ? '' : '<p class="nr-lock">第 2 張以後的照片，要等新的 Code.gs 貼好、部署後才存得進去。</p>')
  }
  drawPh();
  if (noteBox) { noteBox.parentNode.insertBefore(hb, noteBox); noteBox.parentNode.insertBefore(pb, noteBox.nextSibling) }
  pb.addEventListener('click', function (ev) { var b = ev.target.closest('[data-nrdel]'); if (!b) return; pend.splice(+b.dataset.nrdel, 1); drawPh() });
  pb.addEventListener('change', function (ev) {
    var t = ev.target; if (t.type !== 'file' || !t.files) return;
    var fs = [].slice.call(t.files, 0, NR_MAX - pend.length); if (!NR_OK) fs = pend.length ? [] : fs.slice(0, 1); t.value = '';
    fs.forEach(function (f) { var fr = new FileReader(); fr.onload = function () { var im = new Image(); im.onload = function () {
      var s = Math.min(1, 900 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * s; c.height = im.height * s;
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); if (pend.length < NR_MAX) pend.push(fitJpg(c)); drawPh() }; im.src = fr.result }; fr.readAsDataURL(f) });
  });
  // the old 換照片 strip on the picture is replaced by the photo row above
  var cam = fx.querySelector('.rv-ico .rv-cam'); if (cam) cam.remove();
  var ci = fx.querySelector('.rv-ico input[type=file]'); if (ci) ci.remove();
  // save: put 加熱方式 and the photos on the note first, then the usual save runs
  fx.addEventListener('click', function (ev) {
    var s = ev.target.closest('[data-fx="save"]'); if (!s) return;
    var hv = fx.querySelector('#rvHeat'); if (hv) e.heat = hv.value.trim();
    nrSetPhotos(e, NR_OK ? pend : pend.slice(0, 1));
  }, true);
};

/* full-screen photo viewer: swipe or ‹ › / arrow keys, ✕ or the dark background closes */
var nrBox = null;
function nrViewClose() { if (nrBox) { nrBox.remove(); nrBox = null; document.removeEventListener('keydown', nrKey, true) } }
function nrKey(ev) { if (!nrBox) return; if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); nrViewClose() } else if (ev.key === 'ArrowLeft') nrBox._go(-1); else if (ev.key === 'ArrowRight') nrBox._go(1) }
function nrView(list, k, name) {
  nrViewClose(); if (!list.length) return; k = Math.max(0, Math.min(list.length - 1, k || 0));
  nrBox = document.createElement('div'); nrBox.className = 'nr-vw'; nrBox.setAttribute('role', 'dialog'); nrBox.setAttribute('aria-label', (name || '') + ' 的照片');
  var many = list.length > 1;
  nrBox.innerHTML = '<div class="nr-track">' + list.map(function (u, j) { return '<div class="nr-slide"><img src="' + u + '" alt="第 ' + (j + 1) + ' 張照片"></div>' }).join('') + '</div>' +
    '<button type="button" class="nr-vx" aria-label="關閉">✕</button>' +
    (many ? '<button type="button" class="nr-va l" aria-label="上一張">‹</button><button type="button" class="nr-va r" aria-label="下一張">›</button><div class="nr-dots">' + list.map(function () { return '<i></i>' }).join('') + '</div>' : '');
  document.body.appendChild(nrBox);
  var tr = nrBox.querySelector('.nr-track'), dots = nrBox.querySelectorAll('.nr-dots i');
  function show(n, anim) { k = Math.max(0, Math.min(list.length - 1, n)); tr.style.transition = anim === false ? 'none' : ''; tr.style.transform = 'translateX(' + (-100 * k) + '%)';
    [].forEach.call(dots, function (d, j) { d.classList.toggle('on', j === k) });
    var l = nrBox.querySelector('.nr-va.l'), r = nrBox.querySelector('.nr-va.r'); if (l) l.disabled = k === 0; if (r) r.disabled = k === list.length - 1 }
  nrBox._go = function (d) { show(k + d) };
  show(k, false);
  nrBox.addEventListener('click', function (ev) {
    if (ev.target.closest('.nr-va')) { ev.stopPropagation(); show(k + (ev.target.closest('.nr-va').classList.contains('l') ? -1 : 1)); return }
    if (ev.target.closest('.nr-vx') || !ev.target.closest('img')) nrViewClose();
  });
  var x0 = null, y0 = 0, dx = 0;
  nrBox.addEventListener('touchstart', function (ev) { if (ev.touches.length !== 1) return; x0 = ev.touches[0].clientX; y0 = ev.touches[0].clientY; dx = 0; tr.style.transition = 'none' }, {passive: true});
  nrBox.addEventListener('touchmove', function (ev) { if (x0 === null) return; dx = ev.touches[0].clientX - x0; if (Math.abs(dx) > Math.abs(ev.touches[0].clientY - y0)) tr.style.transform = 'translateX(calc(' + (-100 * k) + '% + ' + dx + 'px))' }, {passive: true});
  nrBox.addEventListener('touchend', function () { if (x0 === null) return; var w = nrBox.clientWidth || 1; x0 = null; if (Math.abs(dx) > w * 0.18) show(k + (dx < 0 ? 1 : -1)); else show(k); if (Math.abs(dx) > 8) nrBox._swiped = Date.now() });
  nrBox.addEventListener('click', function (ev) { if (nrBox && nrBox._swiped && Date.now() - nrBox._swiped < 400) { ev.stopPropagation(); ev.preventDefault() } }, true);
  document.addEventListener('keydown', nrKey, true);
  var b = nrBox.querySelector('.nr-vx'); if (b) b.focus();
}
// the list thumbnail and the editor picture open the same viewer, with every photo
nlShow = function (en) { nrView(nrPhotos(en), 0, nbName(en.n)) };

/* 12/4: 加熱方式 works before Code.gs v17+ is pasted — the old backend has no 加熱方式 column, so it rides as the first line
   of 心得 (〔加熱〕…) and is taken back out on load. With the new backend it is saved in its own column and the note stays clean. */
var NR_HEAT = /^〔加熱〕([^\n]*)\n?/;
var _nrImp2 = importState; importState = function (s) {
  if (s && s.eaten) s.eaten.forEach(function (e) { var m = NR_HEAT.exec(e.note || ''); if (m) { if (!e.heat) e.heat = m[1].trim(); e.note = (e.note || '').slice(m[0].length) } });
  return _nrImp2.apply(this, arguments);
};
var _nrExp = exportState; exportState = function () {
  var s = _nrExp.apply(this, arguments); if (NR_OK || !s || !s.eaten) return s;
  s.eaten = s.eaten.map(function (e) { if (!e.heat) return e; var c = Object.assign({}, e); c.note = '〔加熱〕' + e.heat + '\n' + (e.note || ''); delete c.heat; return c });
  return s;
};
