# 12/18 Wendy: 個人 + Date become one category "✨Wendy" (one tick box, same purple)
import os, shutil
p = os.path.join(os.path.dirname(__file__), '..', 'basket', 'base.html')
p = os.path.normpath(p)
bak = p.replace('base.html', 'base.pre_datemerge.html')
if not os.path.exists(bak):
    shutil.copy(p, bak)
s = open(p, encoding='utf-8').read()

def rep(a, b):
    global s
    assert s.count(a) == 1, ('not unique', a[:80], s.count(a))
    s = s.replace(a, b)

rep("""if(pay&&!r.cals.some(function(c){return c.k==='pay'}))r.cals.push({k:'pay',label:'💳 扣款',id:'pay',w:0,color:'#e0a030'});return r}""",
"""if(pay&&!r.cals.some(function(c){return c.k==='pay'}))r.cals.push({k:'pay',label:'💳 扣款',id:'pay',w:0,color:'#e0a030'});
  // 12/18 her Date calendar joins 個人 as one group "✨Wendy": one tick box, same purple, everywhere (calendar, home, tooltip)
  var me=r.cals.filter(function(c){return c.k==='me'})[0],dk={},nd=0;
  if(me){me.label='✨Wendy';r.cals.forEach(function(c){if(c.k!=='me'&&!liveOf(c)&&/^x/.test(c.k)&&/^\\s*date\\s*$/i.test(c.label||'')){dk[c.k]=1;nd++}});
    if(nd){r.cals=r.cals.filter(function(c){return !dk[c.k]});r.events.forEach(function(e){if(dk[e.k])e.k='me'})}}
  return r}""")

# preview sample: a Date calendar so the local preview shows the merge
rep("""d(9,'草東 巡迴開賣','x4','12:00')],""",
    """d(9,'草東 巡迴開賣','x4','12:00'),d(23,'看電影（示意）','x5','19:30'),d(14,'晚餐（示意）','x5','18:00')],""")
rep("""{k:'x4',label:'LIVE王 - 售票資訊',id:'live-tix',w:0,color:'#3f9e5e'}]}}""",
    """{k:'x4',label:'LIVE王 - 售票資訊',id:'live-tix',w:0,color:'#3f9e5e'},{k:'x5',label:'Date',id:'date',w:0,color:'#e67c73'}]}}""")

open(p, 'w', encoding='utf-8').write(s)
print('ok')
