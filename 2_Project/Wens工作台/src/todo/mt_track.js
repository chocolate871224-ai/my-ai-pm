/* ---------- 12/5 信件追蹤 inside the 待辦 tab (approved 12/5, mockup 9G7U1YbNdJ8gyWSyJj4YG2; she: 放到「待辦」中顯示) ----------
   For every mail thread behind an open to-do (or one finished in the last 3 days): who is waiting for whom, a 4-step progress bar,
   and each message with its time and gist; how long she took to reply (green within a day, orange after).
   The backend's mail check stores the thread as JSON in the mails row (`tl`: [{m:1 if hers, w:sender, at:'yyyy-MM-dd HH:mm', k:gist}]).
   Rows without `tl` (before the new Code.gs is pasted) simply don't show here. */
var MT_OPEN = {};
function mtTl(m) { try { var a = JSON.parse(m.tl || '[]'); return Array.isArray(a) ? a.filter(function (x) { return x && x.at }) : [] } catch (_) { return [] } }
function mtThread(m) { var id = String(m.id || ''); return id.indexOf('f:') === 0 ? id.split(':')[1] : id }
function mtDate(s) { var p = String(s).split(/[- :]/); return new Date(+p[0], +p[1] - 1, +p[2], +(p[3] || 0), +(p[4] || 0)) }
function mtWhen(s, prev) { var d = mtDate(s), same = prev && String(prev).slice(0, 10) === String(s).slice(0, 10);
  return (d.getMonth() + 1) + '/' + d.getDate() + (same ? '' : '（' + '日一二三四五六'.charAt(d.getDay()) + '）') + ' ' + String(s).slice(11, 16) }
function mtGap(a, b) { var n = Math.round((mtDate(b) - mtDate(a)) / 60000); if (n < 0) return null;
  var t = n < 60 ? n + ' 分鐘' : n < 1440 ? Math.floor(n / 60) + ' 小時' + (n % 60 ? ' ' + (n % 60) + ' 分' : '') : Math.floor(n / 1440) + ' 天' + (Math.floor(n % 1440 / 60) ? ' ' + Math.floor(n % 1440 / 60) + ' 小時' : '');
  return {t: t + '後回', slow: n > 1440, min: n} }
function mtMD(s) { var m = /(\d{1,2})\s*[\/月]\s*(\d{1,2})/.exec(s || ''); return m ? {m: +m[1], d: +m[2]} : null }
function mtPast(md) { if (!md) return false; var y = TODAY.getFullYear(), d = new Date(y, md.m - 1, md.d); if (d - TODAY > 200 * 864e5) d.setFullYear(y - 1); return d < TODAY }
function mtSteps(m, t, tl) {
  var mine = tl.filter(function (x) { return +x.m }), theirs = tl.filter(function (x) { return !+x.m }), L, done;
  if (m.kind === 'offer') {
    var det = {}; try { det = JSON.parse(m.det || '{}') } catch (_) {}
    var rep = mtMD(((det.info || []).join(' ').match(/報到時間[：:]\s*\S+/) || [''])[0].replace(/^\D*\d{4}\s*[\/-]/, '')) || (t && t.due ? {m: +t.due.slice(5, 7), d: +t.due.slice(8, 10)} : null);
    var em = (det.secs || []).filter(function (s) { return /Email|寄/.test(s.h) })[0];
    var sent = em ? em.items.every(function (i) { return i.done }) : false;
    var firstT = theirs[0] ? theirs[0].at : '', repl = mine.filter(function (x) { return x.at > firstT });
    if (repl.length >= 2) sent = true;
    L = ['錄取', '回覆意願', '寄資料', rep ? rep.m + '/' + rep.d + ' 報到' : '報到'];
    done = [true, repl.length >= 1, sent, mtPast(rep)];
    return {L: L, done: done, rep: rep};
  }
  if (m.cat === '求職') {
    var iv = mtMD(m.cal) || mtMD((theirs.filter(function (x) { return /面試|聊|meet|會議/i.test(x.k) })[0] || {}).k);
    var asked = !!m.cal || theirs.some(function (x) { return /面試|聊|時間|邀請|日曆|meet|會議/i.test(x.k) });
    L = ['應徵', '約面試', iv ? '面試 ' + iv.m + '/' + iv.d : '面試', '等結果'];
    done = [true, asked, asked && mtPast(iv), false];
    return {L: L, done: done};
  }
  L = ['寄出', '對方回覆', '處理中', '完成'];
  done = [tl.length > 0, theirs.length > 0 && mine.length > 0, !!(t && t.done), !!(t && t.done)];
  return {L: L, done: done};
}
function mtCards() {
  var tk = isoD(TODAY), seen = {}, out = [];
  MAILS.forEach(function (m) {
    var tl = mtTl(m); if (!tl.length) return;
    var t = TD.filter(function (q) { return q.mail === m.id })[0]; if (!t) return;
    if (t.done && Math.round((TODAY - parseD(t.done)) / 864e5) > 3) return;
    if (tCat !== '全部' && t.cat !== tCat) return;
    var th = mtThread(m); if (seen[th]) { var o = seen[th]; if (o.t.done && !t.done) { o.m = m; o.t = t } if (tl.length > o.tl.length) o.tl = tl; return }
    seen[th] = {m: m, t: t, tl: tl, th: th}; out.push(seen[th]);
  });
  return out.sort(function (a, b) { var x = a.tl[a.tl.length - 1].at, y = b.tl[b.tl.length - 1].at; return x < y ? 1 : -1 });
}
function mtCard(c) {
  var m = c.m, t = c.t, tl = c.tl, last = tl[tl.length - 1], st = mtSteps(m, t, tl), open = !!MT_OPEN[c.th];
  var pill = t.done ? ['ok', '處理完了'] : st.rep && !mtPast(st.rep) && st.done[2] ? ['you', st.L[3]] : m.kind !== 'offer' && m.cat === '求職' && st.done[2] ? ['wait', '等結果'] : +last.m ? ['wait', '等對方回'] : ['you', '等妳回'];
  var now = st.done.indexOf(false), who = (tl.filter(function (x) { return !+x.m })[0] || {}).w || m.from;
  var subj = String(m.subj || '').replace(/^【([^】]+)】.*$/, '$1').replace(/^應徵\s*/, '').replace(/\s*[—–]\s.*$/, '').replace(/(股份)?有限公司/g, '').trim();
  var show = open ? tl : tl.slice(-3), hid = tl.length - show.length;
  var h = '<article class="mt-card" data-mtc="' + esc(c.th) + '"><div class="mt-h"><div class="mt-ti"><b>' + esc(subj || m.subj) + '</b><small>' + esc(who) + ' · ' + tl.length + ' 封</small></div><span class="mt-pill ' + pill[0] + '">' + esc(pill[1]) + '</span></div>' +
    '<div class="mt-steps" role="img" aria-label="進度：' + esc(st.L.map(function (l, i) { return l + (st.done[i] ? ' ✓' : '') }).join('、')) + '">' + st.L.map(function (l, i) { return '<i class="' + (st.done[i] ? 'done' : i === now ? 'now' : '') + '"></i>' }).join('') + '</div>' +
    '<div class="mt-sl" aria-hidden="true">' + st.L.map(function (l, i) { return '<span' + (i === now ? ' class="now"' : '') + '>' + esc(l) + '</span>' }).join('') + '</div>';
  if (hid) h += '<button type="button" class="mt-more" data-mtx="' + esc(c.th) + '">↑ 前面還有 ' + hid + ' 封</button>';
  h += '<div class="mt-tl">';
  show.forEach(function (x, i) {
    var gi = tl.indexOf(x), prev = gi > 0 ? tl[gi - 1] : null, gap = +x.m && prev && !+prev.m ? mtGap(prev.at, x.at) : null;
    var inTime = gap && prev && /(2|兩|二)\s*(日|天)內/.test(prev.k) && gap.min <= 2880;
    h += '<div class="mt-m' + (+x.m ? ' mine' : '') + '"><div class="mt-w"><b>' + (+x.m ? '妳' : esc(x.w || who)) + '</b>' + mtWhen(x.at, prev && prev.at) +
      (gap ? '<span class="mt-gap' + (gap.slow ? ' slow' : '') + '">' + gap.t + '</span>' : '') + (inTime ? '<span class="mt-pill ok sm">在期限內</span>' : '') + '</div>' +
      '<div class="mt-k">' + esc(x.k || '（沒有內文）') + '</div></div>';
  });
  h += '</div>' + (open && tl.length > 3 ? '<button type="button" class="mt-more" data-mtx="' + esc(c.th) + '">收起</button>' : '') +
    '<div class="mt-f"><button type="button" class="mt-todo" data-topen="' + t.id + '">' + (t.done ? '✓ ' : '') + esc(t.t) + '</button>' + (m.url ? '<a class="mt-open" href="' + esc(m.url) + '" target="_blank" rel="noopener">開信 ›</a>' : '') + '</div></article>';
  return h;
}
var _mtTodoView = todoView; todoView = function () {
  var h = _mtTodoView.apply(this, arguments), cs = mtCards(); if (!cs.length) return h;
  var sec = '<section class="mt-sec" aria-label="信件追蹤"><div class="mt-sh"><b>📬 信件追蹤</b><small>' + cs.length + ' 件往來</small></div>' + cs.map(mtCard).join('') + '</section>';
  var k = h.indexOf('<button type="button" class="tdone-tg"'); return k < 0 ? h + sec : h.slice(0, k) + sec + h.slice(k);
};
document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-mtx]'); if (!b) return; MT_OPEN[b.dataset.mtx] = !MT_OPEN[b.dataset.mtx]; render() });
