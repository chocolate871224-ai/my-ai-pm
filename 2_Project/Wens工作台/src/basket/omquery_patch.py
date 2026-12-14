import shutil
p='99_TEMP/basket/basket_module.js'
shutil.copy(p,'99_TEMP/basket/basket_module.pre_omquery.js')
s=open(p,encoding='utf-8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:70]
    s=s.replace(a,b)

# 1. detail block: always there for parcels; copy number / search mail / 7-11 / paste tracking no.
rep("""function omDetail(o){if(!(o.ono||o.mail||o.url||o.track))return '';""",
"""/* 12/15: a parcel order always gets a way to check it, even when no mail matched (or the mail was deleted) */
function omParcel(o){return !meetup(o)&&(o.source==='shop'||o.pickup==='超商')}
function omGmail(o){var s=(o.seller||orderBrand(o)||'').trim(),v=[s];if(/果/.test(s))v.push(s.replace(/果/g,'菓'));if(/菓/.test(s))v.push(s.replace(/菓/g,'果'));
  var q=o.ono?o.ono:v.filter(Boolean).map(function(x){return '"'+x+'"'}).join(' OR ');return 'https://mail.google.com/mail/#search/'+encodeURIComponent(q)}
function omTrkIn(o){return o.track?'':'<label class="omq-in"><span>交貨便單號</span><input data-omtrk="'+o.id+'" placeholder="貼上單號" autocomplete="off" spellcheck="false" aria-label="交貨便單號"></label>'}
function omDetail(o){if(!(o.ono||o.mail||o.url||o.track)){if(!omParcel(o))return '';
    var nm=esc((o.seller||orderBrand(o)||'').trim()||'這家');
    return '<div class="om-det"><p class="omq-no">還沒對到這筆的訂單信／出貨信，先自己查：</p><div class="om-l"><a href="'+esc(omGmail(o))+'" target="_blank" rel="noopener">✉ 信箱搜「'+nm+'」↗</a><a href="'+TRACK_URL+'" target="_blank" rel="noopener">🔍 7-11 查詢 ↗</a></div>'+omTrkIn(o)+'</div>'}""")
rep("""  var ln='<div class="om-l">'+(o.mail?'<a href="'+esc(o.mail)+'" target="_blank" rel="noopener">✉ 看原信 ↗</a>':'')+(o.url?'<a href="'+esc(o.url)+'" target="_blank" rel="noopener">🛒 賣貨便訂單 ↗</a>':'')+(o.track?'<a href="'+TRACK_URL+'" target="_blank" rel="noopener" data-cp="'+esc(o.track)+'">🔍 查貨態（複製單號）</a>':'')+'</div>';
  return '<div class="om-det">'+tr+kv+ln+'</div>'}""",
"""  var ln='<div class="om-l">'+(o.mail?'<a href="'+esc(o.mail)+'" target="_blank" rel="noopener">✉ 原信 ↗</a>':'<a href="'+esc(omGmail(o))+'" target="_blank" rel="noopener">✉ 信箱搜這筆 ↗</a>')+(o.url?'<a href="'+esc(o.url)+'" target="_blank" rel="noopener">🛒 賣貨便看貨態 ↗</a>':'')+(o.ono?'<button type="button" data-cp="'+esc(o.ono)+'">📋 複製編號</button>':'')+(o.track?'<a href="'+TRACK_URL+'" target="_blank" rel="noopener" data-cp="'+esc(o.track)+'">🔍 查貨態（複製單號）</a>':'<a href="'+TRACK_URL+'" target="_blank" rel="noopener">🔍 7-11 查詢 ↗</a>')+'</div>';
  return '<div class="om-det">'+tr+kv+(o.track||sent?'':'<p class="omq-no">賣家還沒寄出貨通知，可以先查：</p>')+ln+(omParcel(o)?omTrkIn(o):'')+'</div>'}
/* paste a 交貨便單號 by hand: kept on the order, 🔍 then copies it */
document.addEventListener('change',function(e){var t=e.target;if(!t||!t.dataset||!t.dataset.omtrk)return;var o=ORDERS[t.dataset.omtrk],v=(t.value||'').replace(/\\s+/g,'').toUpperCase();if(!o||!v)return;
  snap('填交貨便單號');o.track=v;render();toast('單號 '+v+' 存好了，按 🔍 查貨態會自動複製')});""")
rep("""document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-cp]');if(!t)return;var v=t.dataset.cp;""",
"""document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-cp]');if(!t)return;var v=t.dataset.cp;if(t.tagName==='BUTTON')e.stopPropagation();""")
rep("""'.om-l{display:flex;flex-wrap:wrap;gap:6px}.om-l a{""","""'.omq-no{margin:0;font-size:13px;line-height:20px;color:var(--muted)}.omq-in{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--muted)}.omq-in input{flex:1;min-width:0;height:36px;border:1px solid var(--line);border-radius:8px;padding:0 10px;background:var(--sheet);color:var(--ink);font-size:16px}'+
'@media(max-width:720px){.om-l a,.om-l button{height:36px!important}}'+
'.om-l button{height:30px;padding:0 10px;border-radius:8px;border:1px solid var(--em);background:none;color:var(--em);font:inherit;font-size:12px;line-height:1;font-weight:600;display:inline-flex;align-items:center;gap:4px;white-space:nowrap;cursor:pointer}'+
'.om-l{display:flex;flex-wrap:wrap;gap:6px}.om-l a{""")

# 2. order mails link themselves when exactly one open card fits (undo → asks again)
rep("""function omStrip(){omApply();
  var list=OM.filter(function(m){return m.st==='new'&&""",
"""/* 12/15: order mails link themselves when exactly one open card of that brand fits; a second copy of a linked number just closes */
function omAuto(){OM.forEach(function(m){if(m.kind!=='order'||m.st!=='new')return;
  if(m.ono&&Object.keys(ORDERS).some(function(k){return ORDERS[k].ono===m.ono})){omSet(m,'linked');return}
  var mt=omMatches(m);if(mt.length!==1)return;var b=omBrand(m);snap('自動連信 '+b);omLink(mt[0],m);omSet(m,'linked');
  toast('🔗 '+b+' 的訂購信自動接上這筆訂單',false,'<button type="button" data-omauto="'+esc(m.id)+'">復原</button>')})}
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-omauto]');if(!t)return;e.stopPropagation();
  var m=OM.filter(function(x){return x.id===t.dataset.omauto})[0];undo();if(m)omSet(m,'ask');render()},true);
function omStrip(){omAuto();omApply();
  var list=OM.filter(function(m){return (m.st==='new'||m.st==='ask')&&""")
open(p,'w',encoding='utf-8').write(s);print('ok')
