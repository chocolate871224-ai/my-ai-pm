

/* ---------- 12/2：信件細節、報到準備、寄出信件的追蹤、連結預覽（純函式在 mailx.gs） ---------- */
function dxRepliedDone_(dd) { dd.secs.forEach(function (sc) { if (sc.h === '回覆') sc.items.forEach(function (it) { it.done = 1; it.sm = '已回信'; }); }); }
function dxCo_(subj, name) {
  var m = /【([^】]+)】/.exec(subj || ''), c = m ? m[1] : name;
  return String(c || '').replace(/(股份)?有限公司|錄取通知|任用通知|報到通知|\s+/g, '').trim() || name;
}
function dxOfferTitle_(subj, name) { return cut_(dxCo_(subj, name), 12) + '報到準備'; }
function dxSub_(det) { try { var d = JSON.parse(det); return JSON.stringify({info: d.info || [], secs: d.secs || [], note: ''}); } catch (e) { return ''; } }
/* an offer mail she already turned into 「回覆 …」: rename that open to-do to 「…報到準備」 and give it the list */
function dxOfferBackfill_(ex, subj, name, body, td) {
  var title = dxOfferTitle_(subj, name), due = mxReportDue_(body, new Date()) || ex.due;
  var open = td.list.filter(function (t) { return t.mail === ex.id && !t.done; })[0];
  ex.sug = title; ex.due = due; ex.why = ''; ex.st = 'added';
  if (open) { open.t = title; open.due = due || open.due; if (!open.sub) open.sub = dxSub_(ex.det); td.dirty = true; return; }
  td.list.push({id: 'a' + Date.now().toString(36), t: title, due: due, cat: '求職', src: 'mail', mail: ex.id, sub: dxSub_(ex.det)});
  td.dirty = true;
}
/* my last mail in the thread waits on them (沒收到邀請／麻煩再提供…) → a 追蹤 to-do; their reply closes it.
   One per message of mine: deleting the to-do does not bring it back unless I write again. */
function dxFollow_(th, last, lastMine, name, subj, text, ups, byId, td) {
  var id = th.getId(), pre = 'f:' + id + ':', today = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
  if (!lastMine) {
    Object.keys(byId).forEach(function (k) {
      if (k.indexOf(pre) !== 0 || byId[k].why === '對方已回信') return;
      byId[k].why = '對方已回信';
      td.list.forEach(function (t) { if (t.mail === k && !t.done) { t.done = today; td.dirty = true; } });
    });
    return;
  }
  var fid = pre + last.getId();
  if (byId[fid]) return;
  var w = mxWait_(last.getPlainBody() || '');
  if (!w) return;
  var sent = last.getDate(), hit = dxMeet_(text + ' ' + w, ups);
  var due = hit ? Utilities.formatDate(hit.s, TZ, 'yyyy-MM-dd') : Utilities.formatDate(new Date(sent.getTime() + 2 * 864e5), TZ, 'yyyy-MM-dd');
  var when = hit ? Utilities.formatDate(hit.s, TZ, 'M/d') + '（' + '日一二三四五六'.charAt(+Utilities.formatDate(hit.s, TZ, 'u') % 7) + '）' + (hit.all ? '' : Utilities.formatDate(hit.s, TZ, 'HH:mm') + ' ') + hit.t : '';
  var sug = '追蹤 ' + cut_(name, 10) + '：' + w, cat = /面試|面談|履歷|應徵|職缺|求職/.test(text + subj) ? '求職' : '工作';
  byId[fid] = {id: fid, from: name, subj: cleanSubj_(subj), d: Utilities.formatDate(sent, TZ, 'yyyy-MM-dd'),
    sum: '你 ' + Utilities.formatDate(sent, TZ, 'M/d') + ' 寫：「' + w + '」，對方還沒回。', sug: sug, due: due, cat: cat, st: 'added',
    cal: when ? '行事曆已有：' + when : '', why: '', unread: false, cc: false, url: th.getPermalink(), det: '', kind: 'follow', fu: last.getId()};
  td.list.push({id: 'a' + Date.now().toString(36) + Math.floor(Math.random() * 90 + 10), t: sug, due: due, cat: cat, src: 'mail', mail: fid,
    sub: JSON.stringify({info: when ? [when] : [], secs: [], note: '你 ' + Utilities.formatDate(sent, TZ, 'M/d') + ' 寫：' + w + '。對方回信後，這筆會自動打勾。'})});
  td.dirty = true;
}
/* the meeting the thread is about: the next 面試／會議 on her calendar within 7 days */
function dxMeet_(text, ups) {
  if (!/面試|面談|會議|邀請|聊聊|meeting|interview|call/i.test(text)) return null;
  var now = Date.now(), best = null;
  ups.forEach(function (u) {
    var t = u.s.getTime();
    if (t < now - 864e5 || t > now + 7 * 864e5 || !/面試|面談|會議|meeting|interview/i.test(u.t)) return;
    if (!best || u.s < best.s) best = u;
  });
  return best;
}
/* 待閱讀：the page asks for a link's own title + description right after a paste */
function peekLink(url) {
  url = String(url || '');
  if (!/^https?:\/\//i.test(url)) return {t: '', desc: '', site: '', walled: false};
  var html = '';
  try {
    var r = UrlFetchApp.fetch(url, {muteHttpExceptions: true, followRedirects: true,
      headers: {'User-Agent': 'Mozilla/5.0 (compatible; WensDesk/1.0)', 'Accept-Language': 'zh-TW,zh;q=0.9,en;q=0.8'}});
    if (r.getResponseCode() < 400) html = r.getContentText();
  } catch (e) { html = ''; }
  return mxPeek_(html, url);
}
