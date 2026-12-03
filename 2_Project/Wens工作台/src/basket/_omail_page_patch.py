# one-off (2026-11-27): 訂單信 on the 貝果 page — suggestions at the top of 製作中, mail chip, progress + links on the order card
root = '/Users/c.syuanyu/Downloads/ai-pm-starter-main/99_TEMP/basket/'

def rep(s, old, new):
    assert s.count(old) == 1, (s.count(old), old[:70])
    return s.replace(old, new)

p = root + 'base.html'
s = open(p, encoding='utf-8').read()
s = rep(s, "      var seen={};list.forEach(function(it){var k=it.order||'none';",
        "      if(st.id==='making')body+=omStrip();\n      var seen={};list.forEach(function(it){var k=it.order||'none';")
open(p, 'w', encoding='utf-8').write(s)

p = root + 'basket_module.js'
s = open(p, encoding='utf-8').read()
# order card: mail chip, 已寄出 date, detail block when opened
s = rep(s, "'<span class=\"oc-name\">'+name+'</span>'+tag+",
        "'<span class=\"oc-name\">'+name+'</span>'+(o.ono||o.mail?'<span class=\"om-chip\">✉ 已連信</span>':'')+tag+")
s = rep(s, "var meta=st.id==='making'?(o.date?(meetup(o)?",
        "var meta=st.id==='making'&&o.sentOn&&!meetup(o)?'<span class=\"oc-meta go\">🚚 '+md(parseD(o.sentOn))+' 已寄出</span>':st.id==='making'?(o.date?(meetup(o)?")
s = rep(s, "rows+=acts;", "rows=(open?omDetail(o):'')+rows+acts;")
s += r'''
/* --- 訂單信 (11/27): order mail from the chocolate871224 inbox, read by scanOrders in Code.gs --- */
var OM=window.OM||[];
var TRACK_URL='https://eservice.7-11.com.tw/e-tracking/search.aspx';
if(!(window.google&&google.script&&google.script.run))OM=[ /* preview only: the real 11/26 派不賴 mails */
  {id:'demo1',kind:'order',d:'2026-11-26',shop:'PIPELINE派不賴野生酵母酸種麵包',ono:'CM2611264919527',items:'[{"n":"紙箱 小紙箱1~2顆","p":16,"q":1},{"n":"11/27出貨口味 4_蘭姆無花果可可＊切片","p":340,"q":1},{"n":"11/27出貨口味 7_薰衣草桑椹魔杖","p":115,"q":1}]',fee:129,total:600,store:'保健門市',pay:'取貨付款',track:'',sent:'',link:'',url:'',st:'new'},
  {id:'demo2',kind:'ship',d:'2026-11-26',shop:'PIPELINE派不賴野生酵母酸種麵包',ono:'CM2611264919527',items:'',fee:0,total:0,store:'',pay:'',track:'J0265158',sent:'2026-11-26',link:'',url:'',st:'auto'}];
(function(){var st=document.createElement('style');st.textContent=
'.om-chip{flex:none;height:20px;padding:0 7px;border-radius:999px;font-size:11px;line-height:1;font-weight:700;display:inline-flex;align-items:center;background:color-mix(in srgb,var(--em) 12%,var(--sheet));color:var(--em);white-space:nowrap}'+
'.om-sug{background:var(--sheet);border:1.5px solid var(--em2);border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:8px;box-shadow:0 0 0 3px color-mix(in srgb,var(--em2) 30%,transparent)}'+
'.om-h{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:13px;font-weight:700;line-height:20px}.om-h small{margin-left:auto;font-weight:400;color:var(--muted);font-size:12px}'+
'.om-sug p{margin:0;font-size:13px;line-height:20px;color:var(--muted)}.om-sug p b{color:var(--ink)}'+
'.om-b{display:flex;flex-wrap:wrap;gap:6px}.om-b .mini{height:30px}.om-b .mini.pri{background:var(--hl);border-color:var(--hl);color:var(--hl-ink)}'+
'.om-det{display:flex;flex-direction:column;gap:10px;padding:10px;border-top:1px solid var(--line);margin:0 -10px}'+
'.om-tr{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}.om-tr div{display:flex;flex-direction:column;gap:5px;min-width:0}'+
'.om-tr i{height:6px;border-radius:3px;background:var(--line)}.om-tr .on i{background:var(--em)}'+
'.om-tr .now i{background:repeating-linear-gradient(90deg,var(--em) 0 6px,transparent 6px 10px);outline:1px solid var(--em);outline-offset:-1px}'+
'.om-tr span{font-size:11px;line-height:15px;color:var(--muted)}.om-tr .on span,.om-tr .now span{color:var(--ink);font-weight:600}'+
'.om-kv{display:grid;grid-template-columns:auto minmax(0,1fr);gap:2px 12px;margin:0;font-size:13px;line-height:20px}.om-kv dt{color:var(--muted)}.om-kv dd{margin:0;min-width:0;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}'+
'.om-l{display:flex;flex-wrap:wrap;gap:6px}.om-l a{height:30px;padding:0 10px;border-radius:8px;border:1px solid var(--em);color:var(--em);font-size:12px;line-height:1;font-weight:600;display:inline-flex;align-items:center;gap:4px;text-decoration:none;white-space:nowrap}';
document.head.appendChild(st)})();
function omItems(m){try{return JSON.parse(m.items||'[]')||[]}catch(e){return []}}
function omKnownBrands(){var b={};items.forEach(function(it){if(it.brand&&it.brand!=='未填')b[it.brand]=1});return Object.keys(b).filter(function(k){return k.length>=2})}
function omBrand(m){var s=m.shop||'',hit=omKnownBrands().filter(function(b){return s.indexOf(b)>=0}).sort(function(a,b){return b.length-a.length})[0];return hit||s}
function orderBrand(o){if(o.seller)return o.seller;var b=items.filter(function(it){return it.order===o.id})[0];return b?b.brand:''}
/* existing orders that look like this mail: same brand, no mail linked yet, not finished */
function omMatches(m){var b=omBrand(m);return Object.keys(ORDERS).map(function(k){return ORDERS[k]}).filter(function(o){return !o.ono&&orderBrand(o)===b&&items.some(function(it){return it.order===o.id&&it.status!=='done'})})}
function omShipDate(m){var d='';omItems(m).some(function(x){var r=/(\d{1,2})\/(\d{1,2})出貨/.exec(x.n);if(r){d=TODAY.getFullYear()+'-'+pad(+r[1])+'-'+pad(+r[2]);return true}});return d}
function omCleanName(n){return n.replace(/^\d{1,2}\/\d{1,2}出貨\S*\s*/,'').replace(/^\d+[_．.、]\s*/,'').replace(/[＊*]\s*切片/,'（切片）').trim()}
function omIsBread(n){return !/紙箱|提袋|包裝|運費|保冷|袋子|加購/.test(n)}
/* shipping mails fill in 寄出日 and 交貨便單號 on the order they belong to */
var omDone=null;
function omApply(){if(omDone===OM)return;omDone=OM;OM.forEach(function(m){if(m.kind!=='ship'||!m.ono)return;Object.keys(ORDERS).forEach(function(k){var o=ORDERS[k];if(o.ono===m.ono&&!o.track){o.track=m.track;o.sentOn=m.sent}})})}
function omSet(m,st){m.st=st;if(window.google&&google.script&&google.script.run)google.script.run.withFailureHandler(function(){toast('訂單信狀態沒存到，等一下再試')}).setOrderMail(m.id+'|'+st)}
function omLink(o,m){o.ono=m.ono;o.mail=m.link;o.url=m.url;o.total=m.total;o.store=m.store;if(!(+o.fee)&&m.fee)o.fee=m.fee;if(!o.source)o.source='shop';if(!o.seller)o.seller=omBrand(m);omDone=null;omApply()}
function omStrip(){omApply();
  var list=OM.filter(function(m){return m.st==='new'&&(m.kind==='order'||m.kind==='cancel')});if(!list.length)return '';
  return list.map(function(m){var b=omBrand(m);
    if(m.kind==='cancel')return '<div class="om-sug"><div class="om-h"><span class="e">📭</span>'+esc(b)+' 有一筆訂單取消了<small>'+esc(m.d)+'</small></div><p>取消單號 '+esc(m.ono)+'。如果貝果頁有這筆訂單，記得刪掉。</p><div class="om-b">'+(m.link?'<a class="mini" href="'+esc(m.link)+'" target="_blank" rel="noopener">✉ 看原信</a>':'')+'<button type="button" class="mini" data-oml="'+m.id+'|skip">知道了</button></div></div>';
    var its=omItems(m).filter(function(x){return omIsBread(x.n)}),mt=omMatches(m)[0];
    return '<div class="om-sug"><div class="om-h"><span class="e">📬</span>信箱找到 1 筆訂單<small>'+(/myship|sp88/.test(m.link+m.url)||m.ono?'賣貨便 · ':'')+esc(m.d)+'</small></div>'+
      '<p><b>'+esc(b)+'</b>'+(its.length?' · '+its.map(function(x){return esc(omCleanName(x.n))+' ×'+x.q+' $'+x.p}).join('、'):' · 品項要自己補')+(m.fee?' · 運費 $'+m.fee:'')+(m.store?' · 7-11 '+esc(m.store)+(m.pay?esc(m.pay):''):'')+'</p>'+
      (mt?'<p>看起來是你已經建好的「'+esc(orderBrand(mt))+(mt.date?' '+md(parseD(mt.date))+' 出貨':'')+'」那筆。</p>':'')+
      '<div class="om-b">'+(mt?'<button type="button" class="mini pri" data-oml="'+m.id+'|link|'+mt.id+'">🔗 接到這筆訂單</button>':'')+'<button type="button" class="mini'+(mt?'':' pri')+'" data-oml="'+m.id+'|new">＋ '+(mt?'另外建新訂單':'建成訂單')+'</button><button type="button" class="mini" data-oml="'+m.id+'|skip">不是貝果</button></div></div>'}).join('');
}
function omNew(m){var b=omBrand(m),d=omShipDate(m),oid=addOrder({source:'shop',platform:'',seller:b,date:d||null,pickup:'超商',plan:here,arrived:false});
  omItems(m).filter(function(x){return omIsBread(x.n)}).forEach(function(x){var nm=omCleanName(x.n),sl=/切片|酸種/.test(x.n),g=sl?{cat:'slice',guess:false}:guessCat(nm,'',null);
    items.push({id:nid('i'),name:nm,qty:x.q,cat:g.cat,unit:g.cat==='slice'?'顆':'',guess:g.guess,brand:b,status:'making',order:oid,home:null,price:x.p})});
  omLink(ORDERS[oid],m);return oid}
function omDetail(o){if(!(o.ono||o.mail||o.url))return '';
  var src=OM.filter(function(m){return m.kind==='order'&&m.ono&&m.ono===o.ono})[0],od=src&&src.d,sent=o.sentOn,arr=o.arrived;
  function step(on,now,t){return '<div class="'+(on?'on':now?'now':'')+'"><i></i><span>'+t+'</span></div>'}
  var eta=sent?md(addDays(parseD(sent),2))+'–'+md(addDays(parseD(sent),4)):'寄出後 2–3 天';
  var tr=meetup(o)?'':'<div class="om-tr">'+step(!!od||!!o.ono,false,'訂單成立<br>'+(od?md(parseD(od)):'—'))+step(!!sent,!sent,'賣家寄出<br>'+(sent?md(parseD(sent)):'等寄出'))+step(!!arr,!!sent&&!arr,arr?'已到店<br>'+(o.arrivedOn?md(parseD(o.arrivedOn)):''):'預計到店<br>'+eta)+step(false,!!arr,'取件<br>到店 4 天內')+'</div>';
  var kv='<dl class="om-kv">'+(o.ono?'<dt>訂單編號</dt><dd>'+esc(o.ono)+'</dd>':'')+(o.track?'<dt>交貨便單號</dt><dd>'+esc(o.track)+'</dd>':'')+(o.store?'<dt>取貨</dt><dd>7-11 '+esc(o.store)+'</dd>':'')+(+o.total?'<dt>'+(src&&/取貨付款/.test(src.pay)?'到店要付':'總額')+'</dt><dd>$'+o.total+'</dd>':'')+'</dl>';
  var ln='<div class="om-l">'+(o.mail?'<a href="'+esc(o.mail)+'" target="_blank" rel="noopener">✉ 看原信 ↗</a>':'')+(o.url?'<a href="'+esc(o.url)+'" target="_blank" rel="noopener">🛒 賣貨便訂單 ↗</a>':'')+(o.track?'<a href="'+TRACK_URL+'" target="_blank" rel="noopener" data-cp="'+esc(o.track)+'">🔍 查貨態（複製單號）</a>':'')+'</div>';
  return '<div class="om-det">'+tr+kv+ln+'</div>'}
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-cp]');if(!t)return;var v=t.dataset.cp;
  try{navigator.clipboard.writeText(v).then(function(){toast('已複製單號 '+v+'，貼到查詢頁')},function(){toast('單號 '+v+'（自己複製一下）')})}catch(x){toast('單號 '+v)}},true);
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-oml]');if(!t)return;e.stopPropagation();
  var p=t.dataset.oml.split('|'),m=OM.filter(function(x){return x.id===p[0]})[0];if(!m)return;
  if(p[1]==='skip'){omSet(m,'skip');render();return}
  if(p[1]==='link'){var o=ORDERS[p[2]];if(!o)return;snap('連信 '+omBrand(m));omLink(o,m);omSet(m,'linked');render();toast('🔗 '+omBrand(m)+' 這筆訂單連上信件了');return}
  if(p[1]==='new'){snap('從信建訂單 '+omBrand(m));omNew(m);omSet(m,'linked');render();toast('📬 '+omBrand(m)+' 的訂單建好了');return}
},true);
'''
open(p, 'w', encoding='utf-8').write(s)
print('patched')
