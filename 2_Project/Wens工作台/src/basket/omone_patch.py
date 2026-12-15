import shutil
p='99_TEMP/basket/basket_module.js'
shutil.copy(p,'99_TEMP/basket/basket_module.pre_omone.js')
s=open(p,encoding='utf-8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:80]
    s=s.replace(a,b)
# 12/15 (approved mockup): one 🔍 查貨態 that goes where the status really is; 原信 secondary; copy next to the number
rep("""    var nm=esc((o.seller||orderBrand(o)||'').trim()||'這家');
    return '<div class="om-det"><p class="omq-no">還沒對到這筆的訂單信／出貨信，先自己查：</p><div class="om-l">'+(omGmail(o)?'<a href="'+esc(omGmail(o))+'" target="_blank" rel="noopener">✉ 信箱搜「'+nm+'」↗</a>':'')+'<a href="'+TRACK_URL+'" target="_blank" rel="noopener">🔍 7-11 查詢 ↗</a></div>'+omTrkIn(o)+'</div>'}""",
"""    return '<div class="om-det"><p class="omq-no">還沒對到這筆的信。</p>'+(omGmail(o)?'<div class="om-l"><a href="'+esc(omGmail(o))+'" target="_blank" rel="noopener">🔍 在信箱找這筆 ↗</a></div>':'')+omTrkIn(o)+'</div>'}""")
rep("""(o.ono?'<dt>訂單編號</dt><dd>'+esc(o.ono)+'</dd>':'')""",
    """(o.ono?'<dt>訂單編號</dt><dd>'+esc(o.ono)+'<button type="button" class="omq-cp" data-cp="'+esc(o.ono)+'">複製</button></dd>':'')""")
rep("""  var ln='<div class="om-l">'+(o.mail?'<a href="'+esc(o.mail)+'" target="_blank" rel="noopener">✉ 原信 ↗</a>':omGmail(o)?'<a href="'+esc(omGmail(o))+'" target="_blank" rel="noopener">✉ 信箱搜這筆 ↗</a>':'')+(o.url?'<a href="'+esc(o.url)+'" target="_blank" rel="noopener">🛒 賣貨便看貨態 ↗</a>':'')+(o.ono?'<button type="button" data-cp="'+esc(o.ono)+'">📋 複製編號</button>':'')+(o.track?'<a href="'+TRACK_URL+'" target="_blank" rel="noopener" data-cp="'+esc(o.track)+'">🔍 查貨態（複製單號）</a>':'<a href="'+TRACK_URL+'" target="_blank" rel="noopener">🔍 7-11 查詢 ↗</a>')+'</div>';
  return '<div class="om-det">'+tr+kv+(o.track||sent?'':'<p class="omq-no">賣家還沒寄出貨通知，可以先查：</p>')+ln+(omParcel(o)?omTrkIn(o):'')+'</div>'}""",
"""  var go=o.track?'<a href="'+TRACK_URL+'" target="_blank" rel="noopener" data-cp="'+esc(o.track)+'">🔍 查貨態（複製單號）↗</a>':o.url?'<a href="'+esc(o.url)+'" target="_blank" rel="noopener">🔍 查貨態（賣貨便訂單頁）↗</a>':omGmail(o)?'<a href="'+esc(omGmail(o))+'" target="_blank" rel="noopener">🔍 在信箱找這筆 ↗</a>':'';
  var ln='<div class="om-l">'+go+(o.mail?'<a class="omq-2" href="'+esc(o.mail)+'" target="_blank" rel="noopener">✉ 原信 ↗</a>':'')+'</div>';
  return '<div class="om-det">'+tr+kv+ln+(omParcel(o)&&!o.url?omTrkIn(o):'')+'</div>'}""")
rep("""placeholder="貼上單號" autocomplete""","""placeholder="有單號就貼這裡" autocomplete""")
rep("""'@media(max-width:720px){.om-l a,.om-l button{height:36px!important}}'+""",
    """'@media(max-width:720px){.om-l a,.om-l button{height:36px!important}}'+
'.om-l a.omq-2{border-color:var(--line);color:var(--muted)}.omq-cp{margin-left:8px;height:32px;padding:0 10px;border-radius:6px;border:1px solid var(--line);background:none;color:var(--muted);font:inherit;font-size:12px;cursor:pointer;vertical-align:middle}'+""")
open(p,'w',encoding='utf-8').write(s);print('ok')
