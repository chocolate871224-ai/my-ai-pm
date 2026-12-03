/* 12/4 she writes the evening 復盤 after midnight, so every review saved before today's fix carries the next day's date
   (e.g. 12/3's 勞保 news saved as 12/4). Move each of those back one day, once: reviews saved by the fixed page carry
   edited=true, and a moved one gets edited=true too, so nothing moves twice. Saved to the sheet so every device agrees. */
function rvShift(rows) {
  var n = 0;
  (rows || []).forEach(function (r) {
    if (r.s !== '復盤' || (r.src && r.src !== 'me') || r.key || r.edited || !/^\d{4}-\d\d-\d\d$/.test(r.d || '')) return;
    r.d = isoD(addDays(parseD(r.d), -1)); r.edited = true; n++;
  });
  return n;
}
var _rvGot = deskGot; deskGot = function (r) {
  var n = r ? rvShift(r.worklog) : 0;
  var out = _rvGot.apply(this, arguments);
  if (n && deskSt === 'ok') deskSave();
  return out;
};
