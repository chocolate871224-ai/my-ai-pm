/* 12/9 (approved, mockup 7kJXAMXMJSh91BALuuYBMY): the 待辦 分類 menu and the 新增行程 日曆 menu become a row of buttons.
   The real <select> stays (hidden) so saving and 「＋ 新分類…」 (tcat.js) work as before; the buttons just set it. */
var SG_SEL = 'select[data-tnewcat],select[data-cf="cal"]';
function sgBuild(sel) {
  var row = sel._sgRow;
  if (!row) { row = document.createElement('div'); row.className = 'sg-row'; row.setAttribute('role', 'group'); row.setAttribute('aria-label', sel.getAttribute('aria-label') || '選擇'); sel.classList.add('sg-src'); sel.after(row); sel._sgRow = row; sel.addEventListener('change', function () { sgBuild(sel) }) }
  row.innerHTML = [].map.call(sel.options, function (o) {
    var add = o.value === '__new';
    return '<button type="button" data-sgv="' + esc(o.value) + '"' + (add ? ' class="sg-add"' : ' aria-pressed="' + (o.value === sel.value) + '"') + '>' + esc(add ? '＋ 新分類' : o.textContent) + '</button>';
  }).join('');
}
function sgScan() { [].forEach.call(document.querySelectorAll(SG_SEL), function (s) { if (!s._sgRow || !s._sgRow.isConnected) { s._sgRow = null; sgBuild(s) } }) }
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('[data-sgv]'); if (!b) return;
  var row = b.closest('.sg-row'), sel = row && row.previousElementSibling; if (!sel || !sel.matches(SG_SEL)) return;
  e.preventDefault(); e.stopPropagation();
  sel.dataset.prev = sel.value; sel.value = b.dataset.sgv;
  sel.dispatchEvent(new Event('input', {bubbles: true})); sel.dispatchEvent(new Event('change', {bubbles: true}));
}, true);
new MutationObserver(sgScan).observe(document.body, {childList: true, subtree: true});
sgScan();
