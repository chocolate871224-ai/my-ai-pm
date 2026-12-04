p = '99_TEMP/todo/home_module.js'
s = open(p, encoding='utf-8').read()
a = "var ur=RD.filter(function(r){return !r.read}).sort(function(a,b){return a.added<b.added?1:-1}).slice(0,2);"
assert s.count(a) == 1
b = ("var rpS=function(r){var d=typeof rtMeta==='function'?rtMeta(r).due:'',n=d?rpDays(d):null;return n!=null&&n<=3?n:99};/* 12/4: links that expire within 3 days come first, with their 期限 */\n"
     "  var ur=RD.filter(function(r){return !r.read&&r.url}).sort(function(a,b){var x=rpS(a),y=rpS(b);return x!==y?x-y:a.added<b.added?1:-1}).slice(0,2);")
s = s.replace(a, b, 1)
c = """<span class="hm-t">'+esc(r.t)+'</span><small>'+esc(r.site||'')+'</small></a>'"""
assert s.count(c) == 1, s.count(c)
s = s.replace(c, """<span class="hm-t">'+esc(r.t)+'</span><small>'+(rpS(r)<99?'<b class="rp-tag rp-tw'+(rpS(r)<=2?' soon':'')+'">'+esc(rpDueTxt(rtMeta(r).due))+'</b> ':'')+esc(r.site||'')+'</small></a>'""", 1)
open(p, 'w', encoding='utf-8').write(s)
p = '99_TEMP/basket/build_basket.py'
s = open(p, encoding='utf-8').read()
x = "_tx('rd_topic.js') + '\\n'"
y = "_tx('rd_topic.css') + '\\n'"
assert s.count(x) == 1 and s.count(y) == 1
s = s.replace(x, x + " + _tx('rd_paste.js') + '\\n'", 1).replace(y, y + " + _tx('rd_paste.css') + '\\n'", 1)
open(p, 'w', encoding='utf-8').write(s)
print('ok')
