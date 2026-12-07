/* ---------- 12/8 信件建議 🗑 刪除 ----------
   Her: 「待辦清單頁面的「信件建議」我看過覺得很不重要的也可以刪掉不要再顯示了，我想要有可以刪除的按鈕」
   Every mail card (new or handled) gets a 🗑 at the top right. Deleting stores state 'del' in the 信件建議 sheet
   (setMailState writes any state; the 30-minute mail check keeps a thread's stored state, so it never comes back).
   'del' cards are not drawn anywhere. The toast has 復原, which puts the card back in its old state. */
var mdU = null;
var _mdCard = mailCard;
mailCard = function (m) {
  var h = _mdCard.apply(this, arguments);
  return h.replace('<div class="mtop">', '<div class="mtop"><button type="button" class="mdel" data-mdel="' + esc(m.id) + '" aria-label="刪除這封建議" title="刪除，不再顯示">🗑</button>');
};
var _mdView = mailView;
mailView = function () {
  var all = MAILS;
  MAILS = all.filter(function (m) { return m.st !== 'del' });
  try { return _mdView.apply(this, arguments) } finally { MAILS = all }
};
var _mdToast = toast;
toast = function (msg, canUndo, extra) { if (!/^🗑 刪掉了/.test(String(msg))) mdU = null; return _mdToast(msg, canUndo, extra) };
var _mdUndo = undo;
undo = function () {
  if (!mdU) { _mdUndo(); return }
  var u = mdU; mdU = null;
  var m = MAILS.filter(function (x) { return x.id === u.id })[0];
  if (m) { m.st = u.st; if (deskSt === 'ok') deskCall('setMailState', m.id + '|' + u.st) }
  render(); toast('↩️ 復原了', false);
};
addEventListener('click', function (e) {
  var t = e.target.closest && e.target.closest('[data-mdel]'); if (!t) return;
  e.preventDefault(); e.stopPropagation();
  var m = MAILS.filter(function (x) { return x.id === t.dataset.mdel })[0]; if (!m) return;
  var was = m.st; m.st = 'del'; if (mOpen === m.id) mOpen = null;
  if (deskSt === 'ok') deskCall('setMailState', m.id + '|del');
  render(); toast('🗑 刪掉了，這封不會再出現', true); mdU = {id: m.id, st: was};
}, true);
