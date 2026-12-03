# 12/2 batch: todo details, follow-ups from her own sent mail, reading preview, work log without life errands
import os
here = os.path.dirname(os.path.abspath(__file__))
p = os.path.join(here, 'desk.gs')
s = open(os.path.join(here, 'desk.pre_details.gs'), encoding='utf-8').read()
def R(a, b):
    global s
    assert s.count(a) == 1, ('not unique', a[:60], s.count(a))
    s = s.replace(a, b)
R("['src','來源'],['mail','信件id'],['done','完成日']];", "['src','來源'],['mail','信件id'],['done','完成日'],['sub','細節']];")
R("['cc','副本'],['url','連結']];", "['cc','副本'],['url','連結'],['det','細節'],['kind','類型'],['fu','追蹤信']];")
R("['note','備註'],['added','加入日'],['read','讀完日']];", "['note','備註'],['added','加入日'],['read','讀完日'],['desc','說明']];")
R("meta: {lastScan: p.getProperty('lastScan') || '', auto: deskAuto_()}};", "meta: {lastScan: p.getProperty('lastScan') || '', auto: deskAuto_(), v16: true}};")
# saveDesk: rows the page never saw (added by the 30-minute mail check after the page loaded) are kept
R("    if (s.todos) writeTable_('todos', s.todos);", """    if (s.todos && s.seen) {
      var inc = {}, seen = {};
      s.todos.forEach(function (t) { inc[t.id] = 1; });
      s.seen.forEach(function (id) { seen[id] = 1; });
      readTable_('todos').forEach(function (t) { if (!inc[t.id] && !seen[t.id]) s.todos.push(t); });
    }
    if (s.todos) writeTable_('todos', s.todos);""")
# scanMail: details, offers, follow-ups
R("""      var ex = byId[id];
      if (ex) { ex.unread = th.isUnread(); if (lastMine && ex.st === 'new') { ex.st = 'done'; ex.why = '你已回信'; } return; }""",
"""      var ex = byId[id], kind = mxKind_(subj + ' ' + body.slice(0, 800)), det = '';
      if (kind || MAIL_KEY.test(text)) { var dd = mxDetail_(body); if (dd.secs.length) { if (lastMine) dxRepliedDone_(dd); det = JSON.stringify(dd); } }
      dxFollow_(th, last, lastMine, name, subj, text, ups, byId, td);
      if (ex) {
        ex.unread = th.isUnread();
        if (det && !ex.det) { ex.det = det; ex.kind = kind; if (kind === 'offer') dxOfferBackfill_(ex, subj, name, body, td); }
        if (lastMine && ex.st === 'new' && ex.kind !== 'offer') { ex.st = 'done'; ex.why = '你已回信'; }
        return;
      }""")
R("""        cc: addr_(cc).indexOf(addr_(me)) >= 0 || (cc.toLowerCase().indexOf(addr_(me).split('@')[0]) >= 0 && to.toLowerCase().indexOf(addr_(me).split('@')[0]) < 0), url: th.getPermalink()};
    });""", """        cc: addr_(cc).indexOf(addr_(me)) >= 0 || (cc.toLowerCase().indexOf(addr_(me).split('@')[0]) >= 0 && to.toLowerCase().indexOf(addr_(me).split('@')[0]) < 0), url: th.getPermalink(),
        det: det, kind: kind};
      if (kind === 'offer' && det) { var nw = byId[id]; nw.sug = dxOfferTitle_(subj, name); nw.due = mxReportDue_(body, m.getDate()) || nw.due; if (lastMine) { nw.st = 'new'; nw.why = '你已回信，信裡還有要準備的'; } }
    });
    if (td.dirty) writeTable_('todos', td.list);""")
R("""    var ups = deskUpcoming_();
    GmailApp.search(""", """    var ups = deskUpcoming_(), td = {list: readTable_('todos'), dirty: false};
    GmailApp.search(""")
# work log: only work, no life errands
R("var WL_SKIP = /健身|", "var WL_LIFE = /貝果|🥯|麵包|面交|取貨|自取|出貨|寄貨|團購|賣貨便|蝦皮|外送|^\\s*w\\/|w\\/\\s*\\S|聚會|生日|看診|牙醫|剪髮|美甲|按摩|家聚/i;\nvar WL_SKIP = /健身|")
R("if (keys[key] || WL_SKIP.test(t) || e.getEndTime() > now) return;", "if (keys[key] || WL_SKIP.test(t) || WL_LIFE.test(t) || e.getEndTime() > now) return;")
R("if (keys[key] || MAIL_SKIP.test(subj) || addr_(m.getTo()) === addr_(me)) return;", "if (keys[key] || MAIL_SKIP.test(subj) || WL_LIFE.test(subj) || addr_(m.getTo()) === addr_(me)) return;")
s += open(os.path.join(here, 'desk_dx.gs'), encoding='utf-8').read()
open(p, 'w', encoding='utf-8').write(s)
print('ok')
