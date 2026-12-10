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
  if (dlWHas(iso)) { var back = {d: from, feel: typed.feel, note: typed.note, gr: typed.gr}, hadText = !!(typed.feel || String(typed.note).trim() || typed.gr.some(function (g) { return String(g || '').trim(); }));
    dlOpenW(iso); if (hadText) dlWToast(md(parseD(iso)) + ' 寫過了，帶出那天的內容', back); return; }
  DL_W = {d: iso, feel: typed.feel, note: typed.note, gr: typed.gr}; DL_OPEN[iso] = true; render();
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
