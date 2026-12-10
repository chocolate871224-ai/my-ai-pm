/* ---------- 12/10 Daily log: the writer can change its day (she forgot yesterday and 寫今天 only gave Thursday) ----------
   - the writer's title is the date 「🌙 12/10 週四 ▾」: tap = the phone's own calendar picker (her ask 18:41: 「為什麼不用這樣可以選的」); no 寫今天／補寫 wording; never after today
   - switching to a day that already has a 復盤／感恩 loads what she wrote that day; switching to an empty day keeps what she has typed */
var _dlWriter0 = dlWriter;
dlWriter = function (inline) {
  var w = DL_W, h = _dlWriter0(inline), tk = isoD(TODAY);
  var lb = '<label class="dl-wdc dl-wdo">🌙 ' + md(parseD(w.d)) + ' 週' + wd(w.d) + '<span class="dl-wdv" aria-hidden="true">▾</span>' +
    '<input type="date" data-dlwdi value="' + w.d + '" max="' + tk + '" aria-label="寫哪一天（點一下選日期）"></label>';
  /* the date itself is the title: no 寫今天／補寫 wording (her ask: 「為什麼要寫補寫 直接選日期不行嗎」) */
  return h.replace(/(<div class="dl-wh">)<b>[^<]*<\/b><span>[^<]*<\/span>/, '$1' + lb + '<span class="dl-wsp"></span>');
};
function dlWHas(iso) { var w = WL.filter(function (x) { return x.d === iso; })[0]; return !!(w && w.items.some(function (x) { return !x.hide && (x.s === '復盤' || x.s === '感恩'); })); }
function dlWTo(iso) {
  var tk = isoD(TODAY); if (!iso || !DL_W || iso > tk || iso === DL_W.d) return;
  var was = DL_W, from = was.d, typed = {feel: was.feel, note: (document.getElementById('dlNote') || {}).value || was.note, gr: was.gr.slice()};
  if (!dlPhone()) DL_OPEN[from] = false;
  if (dlWHas(iso)) { var back = {d: from, feel: typed.feel, note: typed.note, gr: typed.gr, src: was.src || ''}, hadText = !!(typed.feel || String(typed.note).trim() || typed.gr.some(function (g) { return String(g || '').trim(); }));
    dlOpenW(iso); if (hadText) dlWToast(md(parseD(iso)) + ' 寫過了，帶出那天的內容', back); return; }
  DL_W = {d: iso, feel: typed.feel, note: typed.note, gr: typed.gr, src: was.src || ''}; DL_OPEN[iso] = true; render();
  setTimeout(function () { var f = document.querySelector('.dl-wf'); if (f && !dlPhone()) f.closest('.dl-day').scrollIntoView({behavior: 'auto', block: 'start'}); }, 30);
}
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('[data-dlwset],.dl-wdo'); if (!b || !DL_W) return;
  if (b.classList.contains('dl-wdo')) { var i = b.querySelector('input'); if (i && i.showPicker && e.target !== i) { try { i.showPicker(); e.preventDefault(); } catch (x) {} } return; }
  dlWTo(b.dataset.dlwset);
});
document.addEventListener('change', function (e) { if (e.target.matches && e.target.matches('[data-dlwdi]')) dlWTo(e.target.value); });
/* undo for 'that day was already written': puts back the day and what she had typed */
var dlWBack = null;
function dlWToast(msg, back) { dlWBack = back; toast(msg, false, '<button type="button" data-dlwback>復原</button>'); }
document.addEventListener('click', function (e) { if (!(e.target.closest && e.target.closest('[data-dlwback]')) || !dlWBack) return;
  var b = dlWBack; dlWBack = null; if (typeof toastEl !== 'undefined' && toastEl) toastEl.hidden = true;
  if (DL_W && !dlPhone()) DL_OPEN[DL_W.d] = false; DL_W = b; DL_OPEN[b.d] = true; render(); });

/* 12/11 bug she hit: a Wednesday entry saved on Thursday, she opened Thursday, picked Wednesday, saved, and Thursday still had it.
   The writer now remembers the day its text came from (src). Saving on another day MOVES it: the old day's 復盤／感恩 are removed,
   toast says 從 M/D 移到 M/D with 復原. The writer also gets 🗑 (empty this day, with 復原); 「✎ 改」 on a day is just ✎. */
function dlDayIt(iso) { var w = WL.filter(function (x) { return x.d === iso; })[0]; return w ? w.items : null; }
function dlClearDay(iso) { var it = dlDayIt(iso); if (!it) return; for (var i = it.length - 1; i >= 0; i--) { var x = it[i]; if (x.hide || (x.s !== '復盤' && x.s !== '感恩')) continue; if (x.key) x.hide = true; else it.splice(i, 1); } }
function dlMD(iso) { return md(parseD(iso)) + ' 週' + wd(iso); }
var dlUndoSnap = null;
function dlUndoToast(msg, snap) { dlUndoSnap = snap; toast(msg, false, '<button type="button" data-dlundo>復原</button>'); }
document.addEventListener('click', function (e) { if (!(e.target.closest && e.target.closest('[data-dlundo]')) || !dlUndoSnap) return;
  WL = JSON.parse(dlUndoSnap); dlUndoSnap = null; if (typeof toastEl !== 'undefined' && toastEl) toastEl.hidden = true; DL_W = null; deskSave(); render(); toast('已復原', false); });
var _dlOpenW1 = dlOpenW;
dlOpenW = function (iso) { _dlOpenW1(iso); if (DL_W) { DL_W.src = dlWHas(iso) ? iso : ''; if (DL_W.src) render(); } };
var _dlSaveW1 = dlSaveW;
dlSaveW = function () {
  var w = DL_W; if (!w) return;
  var to = w.d, from = w.src && w.src !== to ? w.src : '', snap = JSON.stringify(WL);
  _dlSaveW1();
  if (from) { dlClearDay(from); deskSave(); render(); dlUndoToast('🌙 從 ' + dlMD(from) + ' 移到 ' + dlMD(to), snap); }
  else toast('🌙 記在 ' + dlMD(to), false);
};
var _dlWriter1 = dlWriter;
dlWriter = function (inline) {
  var h = _dlWriter1(inline), w = DL_W;
  if (!w || !w.src) return h;
  return h.replace('<span class="dl-wsp"></span>', '<span class="dl-wsp"></span><button type="button" class="dl-wdel" data-dlwdel aria-label="刪掉 ' + dlMD(w.src) + ' 的復盤和感恩" title="刪掉這天">🗑</button>');
};
document.addEventListener('click', function (e) { if (!(e.target.closest && e.target.closest('[data-dlwdel]')) || !DL_W || !DL_W.src) return;
  e.stopPropagation(); var iso = DL_W.src, snap = JSON.stringify(WL); dlClearDay(iso); DL_W = null; deskSave(); render(); dlUndoToast('🗑 刪掉了 ' + dlMD(iso) + ' 的日記', snap); }, true);
var _dlReview1 = dlReview;
dlReview = function (D) { return _dlReview1(D).replace('>✎ 改</button>', ' aria-label="改 ' + md(parseD(D.d)) + ' 的日記" title="改">✎</button>'); };
