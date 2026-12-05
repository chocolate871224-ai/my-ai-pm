# 待辦＋信件建議、工作日誌、行程 hover 卡、心得改種類 (approved 11/25). Applied by 99_TEMP/basket/build_basket.py.
import os
here = os.path.dirname(os.path.abspath(__file__))

def apply(s):
    def rep(old, new):
        nonlocal s
        assert s.count(old) == 1, ('not unique', old[:70], s.count(old))
        s = s.replace(old, new)
    # calendar: every event chip registers itself for the hover card (the native title showed a cut-off line)
    rep(""" title="'+esc(e.t+(e.loc?' · '+e.loc:''))+'">'""", """ tabindex="0" data-evi="'+evReg(e)+'">'""")
    rep("""(list.length>3?'<span class="ev-more">還有 '""", """(list.length>3?'<span class="ev-more" tabindex="0" data-evday="'+list.slice(3).map(function(x){return evReg(x)}).join(',')+'">還有 '""")
    rep("""  var cals=(data&&data.cals)||[];\n  if(calForm)""", """  var cals=(data&&data.cals)||[];CALS_TIP=cals;\n  if(calForm)""")
    rep(""" title="點一下在這天新增行程">""", """>""")
    css = open(os.path.join(here, 'todo.css'), encoding='utf-8').read() + open(os.path.join(here, 'home.css'), encoding='utf-8').read() + open(os.path.join(here, 'ck_box.css'), encoding='utf-8').read()
    mod = open(os.path.join(here, 'todo_module.js'), encoding='utf-8').read() + open(os.path.join(here, 'ck_box.js'), encoding='utf-8').read() + open(os.path.join(here, 'home_module.js'), encoding='utf-8').read()
    j = s.rindex('</style>')
    s = s[:j] + css + '\n' + s[j:]
    rep("localMode();\nrender();", mod + "\nlocalMode();\nrender();")
    return s
