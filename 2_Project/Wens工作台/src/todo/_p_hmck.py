import shutil
p = '99_TEMP/todo/home_module.js'
shutil.copy(p, '99_TEMP/todo/home_module.pre_hmck.js')
s = open(p, encoding='utf-8').read()


def R(a, b):
    global s
    assert s.count(a) == 1, a[:80]
    s = s.replace(a, b, 1)


# 1. 今天優先 keeps what it showed today: checked ones stay (struck through) so a mis-tap can be undone
R("var c=hmCands().filter(function(t){return t.id!==nx.tid}),top=c.slice(0,3),tk=isoD(TODAY);",
  "var c=hmCands().filter(function(t){return t.id!==nx.tid}),tk=isoD(TODAY),top=hmPriList(c);")
R("""(top.length?top.map(function(t){var di=tDueInfo(t);return '<div class="hm-todo"><button type="button" class="hm-ck" data-hmdone="'+t.id+'" aria-label="完成「'+esc(t.t)+'」"></button><span class="hm-t">'+esc(t.t)+'</span>'+(di?'<span class="hm-pill '+di.cls+'">'+esc(di.txt)+'</span>':'')+'</div>'}).join('')+(c.length>3?'<p class="hm-sub">還有 '+(c.length-3)+' 件</p>':''):""",
  """(top.length?top.map(function(t){var di=t.done?null:tDueInfo(t);return '<div class="hm-todo'+(t.done?' ck-on':'')+'">'+ckBox(t.done,'data-hmdone="'+t.id+'"','完成「'+esc(t.t)+'」')+'<span class="hm-t"><span class="ck-t">'+esc(t.t)+'</span></span>'+(di?'<span class="hm-pill '+di.cls+'">'+esc(di.txt)+'</span>':'')+'</div>'}).join('')+(c.length>hmPriOpen(top)?'<p class="hm-sub">還有 '+(c.length-hmPriOpen(top))+' 件</p>':''):""")
# 2. tap = toggle in place (no re-render, so the tick can draw itself); tap again = undo
R("if(d.hmdone){var x=TD.filter(function(q){return q.id===d.hmdone})[0];if(x){x.done=isoD(TODAY);deskSave();toast('✓ 完成：'+x.t,false);render()}return}",
  "if(d.hmdone){var x=TD.filter(function(q){return q.id===d.hmdone})[0];if(x){x.done=x.done?'':isoD(TODAY);deskSave();ckSet(t,!!x.done)}return}")
# helpers
R("function hmTd(){return TD.filter(function(t){return !t.done})}",
  "function hmTd(){return TD.filter(function(t){return !t.done})}\n"
  "/* 12/5 今天優先: the rows shown today stay put (ids remembered for today on this device); done ones stay, struck through, until tomorrow */\n"
  "function hmPriList(c){var ids=[];try{ids=JSON.parse(hmGet('pri')||'[]')}catch(_){}var tk=isoD(TODAY),out=[];\n"
  "  ids.forEach(function(id){var t=TD.filter(function(q){return q.id===id})[0];if(t&&(!t.done||t.done===tk)&&c.concat(TD.filter(function(q){return q.done===tk})).indexOf(t)>=0)out.push(t)});\n"
  "  c.forEach(function(t){if(hmPriOpen(out)<3&&out.indexOf(t)<0)out.push(t)});hmSet('pri',JSON.stringify(out.map(function(t){return t.id})));return out}\n"
  "function hmPriOpen(l){return l.filter(function(t){return !t.done}).length}")
open(p, 'w', encoding='utf-8').write(s)
print('ok')
