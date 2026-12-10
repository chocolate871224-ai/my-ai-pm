import json, re, sys, os
root = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')) + '/'  # works on either Mac
desk = root + '2_Project/Wens工作台/'
out = desk + 'gas/'
os.makedirs(out, exist_ok=True)

# ---------- Code.gs with the live data as first-run seed ----------
st = json.load(open(root + '99_TEMP/bagel-live/bagel/state.json', encoding='utf-8'))
st = st.get('data', st)
st['sources'] = {'shop': {'label': '店家直購', 'emoji': '🏬'}, 'resale': {'label': '網友收購', 'emoji': '🤝'}}
code = open(root + '99_TEMP/code_template.gs', encoding='utf-8').read().replace('__SEED__', json.dumps(st, ensure_ascii=False))
# 待辦・信件建議・工作日誌 (11/25); seed = her real to-dos and November work log
code += open(root + '99_TEMP/todo/desk.gs', encoding='utf-8').read().replace('__DESK_SEED__', open(root + '99_TEMP/todo/desk_seed.json', encoding='utf-8').read())
code += open(root + '99_TEMP/todo/mailx.gs', encoding='utf-8').read()
code += open(root + '99_TEMP/order/omail.gs', encoding='utf-8').read()
code += open(root + '99_TEMP/todo/proj.gs', encoding='utf-8').read()  # 專案管理 (12/10)
open(out + 'Code.gs', 'w', encoding='utf-8').write(code)

# ---------- Index.html from the approved demo ----------
s = open(desk + 'mockups/interaction-demo.html', encoding='utf-8').read()
def R(a, b, n=1):
    global s
    c = s.count(a)
    if c != n: sys.exit(f'FAIL {c}: {a[:70]}')
    s = s.replace(a, b)

R('<meta charset="utf-8">\n', '')
R('<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n', '')
R('<title>貝果冷凍庫示範</title>', "<title>Wen's 工作台</title>")
s = s.replace(' <span class="demo-tag">互動示範</span>', '')  # gone since the bagel v5 header (tabs replace the lede)
# real data: no demo seller names
s, k = re.subn(r"\n  if\(ORDERS\.o1&&!ORDERS\.o1\.source\)\{[^\n]*\n  \['o2','o3'\]\.forEach\([^\n]*", '', s)
if k != 1: sys.exit('FAIL demo normalize')
# custom sources are saved too
R("function exportState(){return {v:1,items:items,orders:ORDERS,eaten:eaten.slice(0,300),cats:CATS}}",
  "function exportState(){var src={};for(var k in SOURCE)if(k)src[k]=SOURCE[k];return {v:1,items:items,orders:ORDERS,eaten:eaten.slice(0,300),cats:CATS,sources:src}}")
R("if(s.cats&&s.cats.length)CATS=s.cats;normalize()}", "if(s.cats&&s.cats.length)CATS=s.cats;if(s.sources)for(var sk in s.sources)SOURCE[sk]=s.sources[sk];if(s.omails)OM=s.omails;normalize()}")
# load and save through Apps Script instead of the artifact db
R("ref.set(JSON.parse(json)).then(function(){lastJSON=json;setSave('ok')},function(){setSave('err')}).then(function(){saving=false;if(again){again=false;flushSave()}});",
  "google.script.run.withSuccessHandler(function(){lastJSON=json;setSave('ok');saving=false;if(again){again=false;flushSave()}}).withFailureHandler(function(){setSave('err');saving=false;if(again){again=false;flushSave()}}).saveState(json);")
R("function localMode(){", """function gasInit(){
  if(!(window.google&&google.script&&google.script.run)){localMode();return}
  var c=null;try{c=JSON.parse(localStorage.getItem('wd_state')||'null')}catch(e){c=null}
  if(c&&c.items&&c.items.length){importState(c);mode='cache'}  /* last loaded data shows at once; edits wait for the fresh copy */
  google.script.run.withSuccessHandler(function(st){importState(st);lastJSON=JSON.stringify(exportState());mode='db';render();try{localStorage.setItem('wd_state',JSON.stringify(st))}catch(e){}})
    .withFailureHandler(function(){if(mode!=='cache')mode='slow';render()}).getState();
}
function localMode(){""")
R("localMode();\nrender();", "gasInit();\nrender();")
R("function render(){", "function render(){if(mode==='db'){if(typeof omApply==='function')omApply();setTimeout(scheduleSave,0)}")
R("function saveLabel(){", "function saveLabel(){if(mode==='cache')return '<span class=\"ss\">同步中…</span>';")
R("'<span class=\"ss warnc\">互動示範 · 範例資料</span>'", "'<span class=\"ss warnc\">本機預覽 · 不會存到試算表</span>'")
R("暫時連不到資料庫，等一下再重新整理看看。", "暫時連不到試算表，等一下再重新整理看看。")
# Drive's upload-by-reference stops at ~750 KB (12/4): drop whole-line /* ... */ notes (CSS and JS), never inline ones,
# so strings like accept="image/*" are untouched
import re as _re
_n0 = len(s.encode())
s = _re.sub(r'(?m)^[ \t]*/\*(?:(?!\*/)[\s\S])*\*/[ \t]*\n', '', s)
print('comments stripped', _n0 - len(s.encode()))
open(out + 'Index.html', 'w', encoding='utf-8').write(s)
print('ok', len(code), len(s))
