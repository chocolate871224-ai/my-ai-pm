import shutil
P = '99_TEMP/todo/desk.gs'
shutil.copy(P, '99_TEMP/todo/desk.pre_mt.gs')
s = open(P, encoding='utf-8').read()


def R(a, b, src=None):
    global s
    assert s.count(a) == 1, a[:90]
    s = s.replace(a, b, 1)


R("['kind','類型'],['fu','追蹤信']];", "['kind','類型'],['fu','追蹤信'],['tl','往來']];")
R("function scanMail() {",
  """/* 12/5 信件追蹤: every message of a tracked thread — hers or theirs, when, and the gist (quoted reply, greeting and signature cut off) */
function mxGist_(body) {
  var out = [], lines = String(body || '').split(/\\r?\\n/);
  for (var i = 0; i < lines.length; i++) {
    var l = lines[i].trim();
    if (/^>/.test(l) || /於.{0,40}寫道[：:]?$|^On .{0,80}wrote:?$|^-{2,}\\s*$|^_{5,}|^(Cheers|Best|Regards|Best Regards|Thanks|Sincerely|敬祝|順頌|祝\\s*好|Sent from)\\b/i.test(l)) break;
    if (!l) continue;
    if (!out.length && l.length < 30 && /^(hi|hello|hey|dear)\\b|您好|你好|^嗨|^哈囉/i.test(l)) { var rest = l.replace(/^.*?(您好|你好)[，,：:\\s]*/, ''); if (rest === l || !rest) continue; l = rest; }
    out.push(l);
    if (out.join(' ').length > 120) break;
  }
  return cut_(out.join(' ').replace(/\\s+/g, ' '), 70);
}
function mxTl_(msgs, me) {
  return JSON.stringify(msgs.slice(-12).map(function (x) {
    var mine = isMe_(x.getFrom(), me);
    return {m: mine ? 1 : 0, w: mine ? '' : fromName_(x.getFrom()), at: Utilities.formatDate(x.getDate(), TZ, 'yyyy-MM-dd HH:mm'), k: mxGist_(x.getPlainBody())};
  }));
}
function scanMail() {""")
# attach the thread to every row of it (the mail row and its 追蹤 rows), only for rows that exist
R("      dxFollow_(th, last, lastMine, name, subj, text, ups, byId, td);\n",
  "      dxFollow_(th, last, lastMine, name, subj, text, ups, byId, td);\n"
  "      var tlRows = Object.keys(byId).filter(function (k) { return k === id || k.indexOf('f:' + id + ':') === 0; });\n"
  "      if (tlRows.length) { var tlj = mxTl_(msgs, me); tlRows.forEach(function (k) { byId[k].tl = tlj; }); }\n")
R("      if (kind === 'offer' && det) { var nw = byId[id];",
  "      byId[id].tl = mxTl_(msgs, me);\n      if (kind === 'offer' && det) { var nw = byId[id];")
open(P, 'w', encoding='utf-8').write(s)

c = '99_TEMP/code_template.gs'
shutil.copy(c, '99_TEMP/code_template.pre_mt.gs')
t = open(c, encoding='utf-8').read()
assert t.count("var SCHEMA_V = 'v18';") == 1
t = t.replace("var SCHEMA_V = 'v18';", "var SCHEMA_V = 'v19';", 1)
open(c, 'w', encoding='utf-8').write(t)

b = '99_TEMP/basket/build_basket.py'
shutil.copy(b, '99_TEMP/basket/build_basket.pre_mt.py')
t = open(b, encoding='utf-8').read()
x, y = "_tx('wk_fold.js') + '\\n'", "_tx('wk_fold.css') + '\\n'"
assert t.count(x) == 1 and t.count(y) == 1
t = t.replace(x, x + " + _tx('mt_track.js') + '\\n'", 1).replace(y, y + " + _tx('mt_track.css') + '\\n'", 1)
open(b, 'w', encoding='utf-8').write(t)
print('ok')
