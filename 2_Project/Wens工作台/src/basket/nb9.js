/* 12/9 (approved): remember whether she is using a keyboard, so focus rings only show for keyboard use (nb9.css) */
addEventListener('keydown', function (e) { if (e.key === 'Tab') document.documentElement.classList.add('kbd') }, true);
addEventListener('pointerdown', function () { document.documentElement.classList.remove('kbd') }, true);
/* 12/10 (approved, mockup 12/10 item 4): 心得 Board｜List switch. Board = a wall of equal square photo tiles
   (her first photo, or a faded category picture when there is none), logo + name on one row, stars below; no group
   headings (the category chips filter instead). List = the existing rows. The choice is this device's preference. */
var nlView = (function () { try { return localStorage.getItem('nlView') || 'board' } catch (e) { return 'board' } })();
var _nlHtml = notebookHTML;
notebookHTML = function () {
  var h = _nlHtml.apply(this, arguments), t = document.createElement('template'); t.innerHTML = h;
  var row = t.content.querySelector('.nl-row2'), sw = t.content.querySelector('.nl-sortw');
  if (row && sw) {
    var seg = document.createElement('div'); seg.className = 'homeseg nl-vw'; seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', '顯示方式');
    seg.innerHTML = '<button type="button" data-nlview="board" aria-pressed="' + (nlView === 'board') + '"><span aria-hidden="true">▦</span> Board</button>' +
      '<button type="button" data-nlview="list" aria-pressed="' + (nlView === 'list') + '"><span aria-hidden="true">☰</span> List</button>';
    var vr = document.createElement('div'); vr.className = 'nl-vrow'; vr.appendChild(seg); vr.appendChild(sw); row.after(vr);
  }
  var sec = t.content.querySelector('section.nl');
  if (nlView === 'board' && sec) {
    sec.classList.add('nl-bd');
    var L = t.content.querySelectorAll('.nl-list');
    for (var k = 1; k < L.length; k++) { while (L[k].firstChild) L[0].appendChild(L[k].firstChild); L[k].parentNode.remove() }
    t.content.querySelectorAll('.nl-sec').forEach(function (x) { x.remove() });
    t.content.querySelectorAll('.nl-list>.nl-e').forEach(function (a) {
      var e = eaten[+a.dataset.review], th = a.querySelector('.nl-thumb');
      var mt = a.querySelector('.nl-meta'); if (mt && e && !a.classList.contains('nm-e')) mt.textContent = nlShop(e.b) || '';
      if (th) { th.removeAttribute('data-nlph'); th.setAttribute('tabindex', '-1'); th.setAttribute('aria-hidden', 'true') }
      else if (e) { var d = document.createElement('div'); d.className = 'nl-thumb nl-ph0'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = catIco(cat(eCat(e))); a.appendChild(d) }
    });
  }
  return t.innerHTML;
};
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('[data-nlview]'); if (!b) return;
  e.stopPropagation(); nlView = b.dataset.nlview; try { localStorage.setItem('nlView', nlView) } catch (x) {} render();
  if (document.documentElement.classList.contains('kbd')) { var f = document.querySelector('[data-nlview="' + nlView + '"]'); if (f) f.focus() }
}, true);
