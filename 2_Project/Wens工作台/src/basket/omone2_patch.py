import shutil
p='99_TEMP/basket/basket_module.js'
shutil.copy(p,'99_TEMP/basket/basket_module.pre_omone2.js')
s=open(p,encoding='utf-8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:80]
    s=s.replace(a,b)
# 12/15 her spec: one 「🔍 訂單查詢」 (same 7-11 link, copies the number on tap) + ✉ 原信; no 賣貨便 / 複製編號 / paste field
rep("""    return '<div class="om-det"><p class="omq-no">還沒對到這筆的信。</p>'+(omGmail(o)?'<div class="om-l"><a href="'+esc(omGmail(o))+'" target="_blank" rel="noopener">🔍 在信箱找這筆 ↗</a></div>':'')+omTrkIn(o)+'</div>'}""",
    """    return '<div class="om-det"><p class="omq-no">還沒對到這筆的信。</p><div class="om-l"><a href="'+TRACK_URL+'" target="_blank" rel="noopener">🔍 訂單查詢 ↗</a>'+(omGmail(o)?'<a class="omq-2" href="'+esc(omGmail(o))+'" target="_blank" rel="noopener">✉ 在信箱找這筆 ↗</a>':'')+'</div></div>'}""")
rep("""<dd>'+esc(o.ono)+'<button type="button" class="omq-cp" data-cp="'+esc(o.ono)+'">複製</button></dd>'""","""<dd>'+esc(o.ono)+'</dd>'""")
rep("""  var go=o.track?'<a href="'+TRACK_URL+'" target="_blank" rel="noopener" data-cp="'+esc(o.track)+'">🔍 查貨態（複製單號）↗</a>':o.url?'<a href="'+esc(o.url)+'" target="_blank" rel="noopener">🔍 查貨態（賣貨便訂單頁）↗</a>':omGmail(o)?'<a href="'+esc(omGmail(o))+'" target="_blank" rel="noopener">🔍 在信箱找這筆 ↗</a>':'';
  var ln='<div class="om-l">'+go+(o.mail?'<a class="omq-2" href="'+esc(o.mail)+'" target="_blank" rel="noopener">✉ 原信 ↗</a>':'')+'</div>';
  return '<div class="om-det">'+tr+kv+ln+(omParcel(o)&&!o.url?omTrkIn(o):'')+'</div>'}""",
"""  var no=o.track||o.ono||'';
  var ln='<div class="om-l"><a href="'+TRACK_URL+'" target="_blank" rel="noopener"'+(no?' data-cp="'+esc(no)+'"':'')+'>🔍 訂單查詢 ↗</a>'+(o.mail?'<a class="omq-2" href="'+esc(o.mail)+'" target="_blank" rel="noopener">✉ 原信 ↗</a>':omGmail(o)?'<a class="omq-2" href="'+esc(omGmail(o))+'" target="_blank" rel="noopener">✉ 在信箱找這筆 ↗</a>':'')+'</div>';
  return '<div class="om-det">'+tr+kv+ln+'</div>'}""")
open(p,'w',encoding='utf-8').write(s);print('ok')
