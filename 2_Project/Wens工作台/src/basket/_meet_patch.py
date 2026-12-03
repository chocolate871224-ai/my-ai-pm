# one-off (2026-11-27): 面交／自取 orders never show 運送中; they show the meet-up date instead
root = '/Users/c.syuanyu/Downloads/ai-pm-starter-main/99_TEMP/basket/'

def rep(s, old, new):
    assert s.count(old) == 1, old[:60]
    return s.replace(old, new)

p = root + 'base.html'
s = open(p, encoding='utf-8').read()
s = rep(s, "function shipped(o){return !!(o&&o.date&&parseD(o.date)<=TODAY)}",
        "function meetup(o){return !!o&&/面交|自取/.test(o.pickup||'')}\n"
        "/* 面交／自取 has no 運送中: the order goes straight from 製作中 to 待取貨 on the meet-up day */\n"
        "function shipped(o){return !!(o&&o.date&&!meetup(o)&&parseD(o.date)<=TODAY)}\n"
        "function meetLabel(o){var d=parseD(o.date),t=isoD(d)===isoD(TODAY);return '🤝 '+(t?'今天面交':md(d)+' 面交')}")
s = rep(s, "?(shipped(o)?'<b class=\"intransit\">🚚 已出貨・運送中</b> '+md(parseD(o.date))+' 出貨':md(parseD(o.date))+' 出貨')",
        "?(meetup(o)?meetLabel(o):shipped(o)?'<b class=\"intransit\">🚚 已出貨・運送中</b> '+md(parseD(o.date))+' 出貨':md(parseD(o.date))+' 出貨')")
s = rep(s, "(st.id==='making'&&o.date?(shipped(o)?'🚚 運送中 · ':md(parseD(o.date))+' · '):'')",
        "(st.id==='making'&&o.date?(meetup(o)?meetLabel(o)+' · ':shipped(o)?'🚚 運送中 · ':md(parseD(o.date))+' · '):'')")
s = rep(s, "    else if(shipped(o))out.push({c:'blue',t:'<b>'+esc(oname(o))+' 已出貨，運送中</b>",
        "    else if(meetup(o)&&o.date&&parseD(o.date)<=TODAY)out.push({c:'blue',t:'<b>'+(isoD(parseD(o.date))===isoD(TODAY)?'今天':md(parseD(o.date))+' ')+'跟 '+esc(oname(o))+' 面交</b><small>拿到後按「放進冷凍庫」</small>'});\n"
        "    else if(shipped(o))out.push({c:'blue',t:'<b>'+esc(oname(o))+' 已出貨，運送中</b>")
open(p, 'w', encoding='utf-8').write(s)

p = root + 'basket_module.js'
s = open(p, encoding='utf-8').read()
s = rep(s, "var meta=st.id==='making'?(o.date?(shipped(o)?'<span class=\"oc-meta go\">🚚 運送中</span>'",
        "var meta=st.id==='making'?(o.date?(meetup(o)?'<span class=\"oc-meta'+(parseD(o.date)<=TODAY?' go':'')+'\">'+meetLabel(o)+'</span>':shipped(o)?'<span class=\"oc-meta go\">🚚 運送中</span>'")
open(p, 'w', encoding='utf-8').write(s)
print('patched')
