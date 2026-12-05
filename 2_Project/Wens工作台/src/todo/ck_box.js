/* ---------- 12/5 Animated Checkbox (her spec) — used by 今天優先 ----------
   A real button (aria-pressed) with its own box and an SVG tick. Checking: the box dips then pops a little bigger (~0.4s) and fills,
   the tick draws from bottom-left to top-right (stroke-dashoffset full → 0), the text fades and gets a line through.
   Unchecking plays it back. Keyboard focus keeps a visible outline. */
function ckBox(on, attrs, label) {
  return '<button type="button" class="ck" ' + attrs + ' aria-pressed="' + !!on + '" aria-label="' + label + '">' +
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M5.5 12.5l4.2 4.2L18.5 7.5"/></svg></button>';
}
function ckSet(btn, on) {
  btn.setAttribute('aria-pressed', String(on));
  var row = btn.closest('.hm-todo'); if (row) row.classList.toggle('ck-on', on);
  btn.classList.remove('ck-pop', 'ck-unpop'); void btn.offsetWidth; btn.classList.add(on ? 'ck-pop' : 'ck-unpop');
}
