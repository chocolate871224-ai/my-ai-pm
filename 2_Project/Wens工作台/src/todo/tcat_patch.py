# 12/3 (approved 12/3, mockup MqKdSxVitSYAkRYek6ckbA): own categories + time as 不排時間／哪天做／幾號前.
# 幾號前 is kept as "by":1 inside the to-do's 細節 (sub) JSON, so the sheet columns stay the same (no Code.gs change).
import os
here = os.path.dirname(os.path.abspath(__file__))
def patch(name, pairs):
    p = os.path.join(here, name); s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (name, a[:80], s.count(a))
        s = s.replace(a, b)
    open(p, 'w', encoding='utf-8').write(s)

OPTS_OLD = "Object.keys(TCAT).map(function(c){return '<option'+(c===%s?' selected':'')+'>'+c+'</option>'}).join('')"
patch('todo_module.js', [
  ("var TCAT={'工作':'#2f6fd6','求職':'#7A3FC4','專案':'#16968a','生活':'#e0761a'};",
   "var TCAT={'工作':'#2f6fd6','求職':'#7A3FC4','專案':'#16968a','生活':'#e0761a','有空再做':'#3f8f4f'};\n"
   "var TPAL=['#c2477a','#8a6d1f','#2b8fb8','#9b51e0','#d14d3b','#4f7a28'],tNewMode='none';\n"
   "function tColor(c){if(TCAT[c])return TCAT[c];var h=0;c=String(c||'');for(var i=0;i<c.length;i++)h=(h*31+c.charCodeAt(i))>>>0;return TPAL[h%TPAL.length]}\n"
   "function tCats(){var a=Object.keys(TCAT);(TD||[]).forEach(function(t){if(!t.done&&t.cat&&a.indexOf(t.cat)<0)a.push(t.cat)});return a}\n"
   "function tCatOpts(sel){var a=tCats();if(sel&&a.indexOf(sel)<0)a.push(sel);return a.map(function(c){return '<option'+(c===sel?' selected':'')+'>'+esc(c)+'</option>'}).join('')+'<option value=\"__new\">＋ 新分類…</option>'}\n"
   "function tSubObj(t){try{var o=JSON.parse(t.sub||'');return o&&typeof o==='object'?o:null}catch(_){return null}}\n"
   "function tBy(t){var o=tSubObj(t);return !!(o&&o.by)}\n"
   "function tBySet(t,v){var o=tSubObj(t)||{};if(v)o.by=1;else delete o.by;t.sub=Object.keys(o).length?JSON.stringify(o):''}\n"
   "function tMode(t){return !t.due?'none':tBy(t)?'by':'on'}\n"
   "function tNow(t){if(!t.due||t.done)return false;var n=Math.round((parseD(t.due)-TODAY)/864e5);return tBy(t)?n<=2:n<=0}\n"
   "function tDueInfo(t){var d=dueInfo(t.due);if(!d||!tBy(t))return d;var n=Math.round((parseD(t.due)-TODAY)/864e5),p=t.due.split('-');\n"
   "  return {cls:n<0?'late':n<=2?'soon':'far',txt:n<0?'逾期 '+(-n)+' 天':(+p[1])+'/'+(+p[2])+' 前'}}\n"
   "function tDmSeg(k,m){return '<div class=\"tdm\" role=\"group\" aria-label=\"時間\" data-tdmk=\"'+k+'\">'+[['none','不排時間'],['on','哪天做'],['by','幾號前']].map(function(x){return '<button type=\"button\" data-tdm=\"'+x[0]+'\" aria-pressed=\"'+(m===x[0])+'\">'+x[1]+'</button>'}).join('')+'</div>'}"),
  ("function catTag(c){return '<span class=\"tcat\" style=\"--tc:'+(TCAT[c]||'#7d8590')+'\">'+esc(c)+'</span>'}",
   "function catTag(c){return '<span class=\"tcat\" style=\"--tc:'+tColor(c)+'\">'+esc(c)+'</span>'}"),
  # edit row: time choice on its own line, date only when a time is chosen, own categories
  ("'<div class=\"te-bar\"><input type=\"date\" data-te=\"due\" value=\"'+t.due+'\" aria-label=\"期限\"><select data-te=\"cat\" aria-label=\"分類\">'+" + OPTS_OLD % 't.cat' + "+'</select>'+",
   "tDmSeg(t.id,tMode(t))+'<div class=\"te-bar\"><input type=\"date\" data-te=\"due\" value=\"'+t.due+'\" aria-label=\"日期\"'+(tMode(t)==='none'?' hidden':'')+'><select data-te=\"cat\" aria-label=\"分類\">'+tCatOpts(t.cat)+'</select>'+"),
  ("var d=t.done?null:dueInfo(t.due),m=t.mail", "var d=t.done?null:tDueInfo(t),m=t.mail"),
  ("['none','沒有日期']]", "['none','有空再做（沒排時間）']]"),
  ("var cats=['全部'].concat(Object.keys(TCAT));", "var cats=['全部'].concat(tCats());"),
  ("'<div class=\"tadd\"><input data-tnew placeholder=\"新增待辦，按 Enter\" aria-label=\"新增待辦\"><input type=\"date\" data-tnewdue aria-label=\"期限\"><select data-tnewcat aria-label=\"分類\">'+Object.keys(TCAT).map(function(c){return '<option>'+c+'</option>'}).join('')+'</select>",
   "'<div class=\"tadd\"><input data-tnew placeholder=\"新增待辦，按 Enter\" aria-label=\"新增待辦\">'+tDmSeg('new',tNewMode)+'<input type=\"date\" data-tnewdue aria-label=\"日期\"'+(tNewMode==='none'?' hidden':'')+'><select data-tnewcat aria-label=\"分類\">'+tCatOpts(tCat!=='全部'?tCat:'')+'</select>"),
  ("'<i style=\"background:'+TCAT[c]+'\"></i>')+c+' <span class=\"n\">'", "'<i style=\"background:'+tColor(c)+'\"></i>')+esc(c)+' <span class=\"n\">'"),
  ("data-tcat=\"'+c+'\"", "data-tcat=\"'+esc(c)+'\""),
  ("<select data-mcat=\"'+m.id+'\" aria-label=\"分類\">'+" + OPTS_OLD % 'm.cat' + "+'</select>",
   "<select data-mcat=\"'+m.id+'\" aria-label=\"分類\">'+tCatOpts(m.cat)+'</select>"),
  ("TD.filter(function(t){return !t.done&&t.due&&Math.round((parseD(t.due)-TODAY)/864e5)<=0}).length+'</b> 件今天要做",
   "TD.filter(tNow).length+'</b> 件今天要做"),
  ("else if(d.tok!=null){tEdit=null;demoSaved('待辦')}",
   "else if(d.tok!=null){var xe=tFind(tEdit);if(xe&&!xe.due)tBySet(xe,false);tEdit=null;demoSaved('待辦')}"),
  ("TD.push({id:'t'+Date.now().toString(36),t:inp.value.trim(),due:document.querySelector('[data-tnewdue]').value,cat:document.querySelector('[data-tnewcat]').value,src:'me'});demoSaved('待辦')}",
   "var ndue=tNewMode==='none'?'':document.querySelector('[data-tnewdue]').value,nt={id:'t'+Date.now().toString(36),t:inp.value.trim(),due:ndue,cat:document.querySelector('[data-tnewcat]').value,src:'me'};if(nt.cat==='__new')nt.cat='有空再做';if(ndue&&tNewMode==='by')tBySet(nt,true);TD.push(nt);tNewMode='none';demoSaved('待辦')}"),
])

# home: 幾號前 shows as 「12/10 前」 and only comes up 2 days before
patch('home_module.js', [
  ("function hmRank(t){var tk=isoD(TODAY);if(!t.due)return 4;if(t.due<tk)return 0;if(t.due===tk)return 1;",
   "function hmRank(t){var tk=isoD(TODAY);if(!t.due)return 4;if(t.due<tk)return 0;if(tBy(t))return tNow(t)?2:3;if(t.due===tk)return 1;"),
  ("di=dueInfo(t.due),gap=", "di=tDueInfo(t),gap="),
  ("var di=dueInfo(t.due);return '<div class=\"hm-todo\">", "var di=tDueInfo(t);return '<div class=\"hm-todo\">"),
])

# details panel: a 幾號前 flag alone is not "details"; rewriting details keeps the flag
patch('dx.js', [
  ("function tSub(t){var o=dxParse(t.sub);if(o){",
   "function tHasDet(t){var o=dxParse(t.sub);return !!(o&&(o.info||o.secs||o.note))}\nfunction tSub(t){var o=dxParse(t.sub);if(o&&!(o.info||o.secs||o.note))o=null;if(o){"),
  ("function tSubSet(t,o){t.sub=(o.info.length||o.secs.some(function(s){return s.items.length})||o.note)?JSON.stringify(o):''}",
   "function tSubSet(t,o){var by=tBy(t);delete o.by;if(by)o.by=1;t.sub=(o.info.length||o.secs.some(function(s){return s.items.length})||o.note)?JSON.stringify(o):by?'{\"by\":1}':''}"),
  ("return y.mail===m.id&&!y.sub}).pop();if(!t)return;var d=dxParse(m.det);if(d){t.sub=JSON.stringify({info:d.info||[],secs:d.secs||[],note:''});render()}",
   "return y.mail===m.id&&!tHasDet(y)}).pop();if(!t)return;var d=dxParse(m.det);if(d){t.sub=JSON.stringify(tBy(t)?{info:d.info||[],secs:d.secs||[],note:'',by:1}:{info:d.info||[],secs:d.secs||[],note:''});render()}"),
  ("if(o.note)n.note=o.note;t.sub=JSON.stringify(n);hit=1})", "if(o.note)n.note=o.note;if(o.by)n.by=1;t.sub=JSON.stringify(n);hit=1})"),
  ("(t.due?'<span class=\"dx-due\">期限 '+md(parseD(t.due))+'（'+wd(t.due)+'）</span>':'')",
   "(t.due?'<span class=\"dx-due\">'+(tBy(t)?md(parseD(t.due))+'（'+wd(t.due)+'）前完成':'哪天做 '+md(parseD(t.due))+'（'+wd(t.due)+'）')+'</span>':'')"),
])
print('ok')
