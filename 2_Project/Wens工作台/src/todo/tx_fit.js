/* 12/22 (approved 12/22): long writing boxes grow with the text and the typing line stays above the phone keyboard.
   She typed long 回顧日記 / 貝果心得 and the text scrolled away inside a small box behind the keyboard.
   - boxes: diary 復盤 (#dlNote), bagel 我的筆記 (#rvNote), project 狀態 / 備註 (.pt-f textarea)
   - 16px text in these boxes so iPhone does not zoom the page when she taps in
   - bottom sheets that hold the box sit on top of the keyboard (visualViewport) */
var TX_SEL = '#dlNote,#rvNote,.pt-f textarea,.pt-it textarea';
function txFit(t) { if (!t || t.tagName !== 'TEXTAREA') return; t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; }
function txFitAll() { document.querySelectorAll(TX_SEL).forEach(txFit); }
function txSheet(t) { return t && t.closest && t.closest('.pt-sheet,.dl-sheet,.rv'); }
/* how much of the screen the keyboard covers right now */
function txKb() { var v = window.visualViewport; return v ? Math.max(0, innerHeight - v.height - v.offsetTop) : 0; }
function txLift() {
  var v = window.visualViewport; if (!v) return;
  var a = document.activeElement, s = a && txSheet(a), k = txKb();
  document.querySelectorAll('.pt-sheet,.dl-sheet,.rv').forEach(function (x) {
    if (x !== s || k < 80 || innerWidth > 720) { if (x.dataset.txl) { x.style.removeProperty('bottom'); x.style.removeProperty('max-height'); delete x.dataset.txl; } return; }
    x.dataset.txl = 1; x.style.setProperty('bottom', (k + 8) + 'px', 'important'); x.style.setProperty('max-height', (v.height - 24) + 'px', 'important');
  });
  if (a && a.matches && a.matches(TX_SEL)) txKeep(a);
}
/* keep the line she is typing on above the keyboard: scroll the sheet (or the page) just enough */
function txKeep(t) {
  var v = window.visualViewport, r = t.getBoundingClientRect(), cs = getComputedStyle(t), lh = parseFloat(cs.lineHeight) || 26;
  var atEnd = t.selectionEnd >= t.value.length - 1, caret = atEnd ? r.bottom - parseFloat(cs.paddingBottom || 0) : Math.min(r.bottom, r.top + lh * 2);
  var vis = (v ? v.offsetTop + v.height : innerHeight) - 16; if (caret <= vis) return;
  var box = txSheet(t);
  if (box && box.scrollHeight > box.clientHeight) box.scrollTop += caret - vis; else scrollBy(0, caret - vis);
}
document.addEventListener('input', function (e) { var t = e.target; if (t.matches && t.matches(TX_SEL)) { txFit(t); txKeep(t); } }, true);
document.addEventListener('focusin', function (e) { var t = e.target; if (t.matches && t.matches(TX_SEL)) { txFit(t); setTimeout(txLift, 300); } });
document.addEventListener('focusout', function () { setTimeout(txLift, 100); });
if (window.visualViewport) { visualViewport.addEventListener('resize', txLift); visualViewport.addEventListener('scroll', txLift); }
/* boxes come in with every render: size them once they are on the page */
var txRaf = 0;
new MutationObserver(function () { if (txRaf) return; txRaf = requestAnimationFrame(function () { txRaf = 0; txFitAll(); }); }).observe(document.documentElement, {childList: true, subtree: true});
