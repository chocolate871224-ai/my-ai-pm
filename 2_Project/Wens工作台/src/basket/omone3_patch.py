import shutil
p='99_TEMP/basket/om_fami.js';s=open(p,encoding='utf-8').read()
a="""replace('🔍 查貨態（複製單號）','🔍 查全家貨態（複製單號）')"""
assert s.count(a)==1
s=s.replace(a,"""replace('🔍 訂單查詢 ↗','🔍 全家訂單查詢 ↗')""")
open(p,'w',encoding='utf-8').write(s)

p='99_TEMP/basket/basket_module.js'
shutil.copy(p,'99_TEMP/basket/basket_module.pre_omone3.js')
s=open(p,encoding='utf-8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:80]
    s=s.replace(a,b)
# without a shipping no. the copied number is the order no.: say so
rep("""(no?' data-cp="'+esc(no)+'"':'')""","""(no?' data-cp="'+esc(no)+'"'+(o.track?'':' data-cpk="訂單編號"'):'')""")
rep("""try{navigator.clipboard.writeText(v).then(function(){toast('已複製單號 '+v+'，貼到查詢頁')},function(){toast('單號 '+v+'（自己複製一下）')})}catch(x){toast('單號 '+v)}""",
    """var kd=t.dataset.cpk||'單號',nt=t.dataset.cpk?'（還沒出貨，查詢頁要等交貨便單號）':'，貼到查詢頁';
  try{navigator.clipboard.writeText(v).then(function(){toast('已複製'+kd+' '+v+nt)},function(){toast(kd+' '+v+'（自己複製一下）')})}catch(x){toast(kd+' '+v)}""")
# her 12/15 spec removed the paste field: drop its code and styles
i=s.index("function omTrkIn(o){");j=s.index("\n",i);s=s[:i]+s[j+1:]
i=s.index("/* paste a 交貨便單號 by hand");j=s.index("\n",s.index("snap('填交貨便單號')"));s=s[:i]+s[j+1:]
rep(""".omq-in{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--muted)}.omq-in input{flex:1;min-width:0;height:36px;border:1px solid var(--line);border-radius:8px;padding:0 10px;background:var(--sheet);color:var(--ink);font-size:16px}""","")
rep(""".omq-cp{margin-left:8px;height:32px;padding:0 10px;border-radius:6px;border:1px solid var(--line);background:none;color:var(--muted);font:inherit;font-size:12px;cursor:pointer;vertical-align:middle}""","")
assert 'omTrkIn' not in s and 'data-omtrk' not in s
open(p,'w',encoding='utf-8').write(s);print('ok')
