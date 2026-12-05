import shutil
p = '99_TEMP/todo/dx.js'
shutil.copy(p, '99_TEMP/todo/dx.pre_wk.js')
s = open(p, encoding='utf-8').read()


def R(a, b):
    global s
    assert s.count(a) == 1, a[:80]
    s = s.replace(a, b, 1)


# 12/5 工作日誌: every week is a dropdown (Dropdown Reveal). This week (or the newest) starts open; others start closed.
R("  var days=wlDays(),lastW='',thisW=wlWeekKey(isoD(TODAY));",
  "  var days=wlDays(),lastW='',thisW=wlWeekKey(isoD(TODAY)),wkI=0;")
R("""      h+='<div class="wweek"><b>'+(wk===thisW?'這週 ':wk===isoD(addDays(parseD(thisW),-7))?'上週 ':'')+md(parseD(wk))+'–'+md(e)+'</b><span>'+sum+'</span></div>'}""",
  """      if(h.indexOf('data-wkb=')>=0)h+='</div></div></div>';var op=wkIsOpen(wk,days);wkI=0;
      h+='<div class="wk'+(op?' open':'')+'" data-wkb="'+wk+'"><button type="button" class="wweek wk-btn" data-wkt="'+wk+'" aria-expanded="'+op+'"><b>'+(wk===thisW?'這週 ':wk===isoD(addDays(parseD(thisW),-7))?'上週 ':'')+md(parseD(wk))+'–'+md(e)+'</b><span>'+sum+'</span>'+
        '<svg class="wk-chev" viewBox="0 0 20 20" aria-hidden="true"><path d="m5.5 8 4.5 4.5L14.5 8"/></svg></button><div class="wk-panel"><div class="wk-in">'}""")
R("""    h+='<section class="wday"><div class="wdh">""", """    h+='<section class="wday" style="--i:'+(wkI++)+'"><div class="wdh">""")
R("""  return h+'<p class="note">✅ 勾掉的工作待辦""", """  if(lastW)h+='</div></div></div>';
  return h+'<p class="note">✅ 勾掉的工作待辦""")
open(p, 'w', encoding='utf-8').write(s)
print('ok')
