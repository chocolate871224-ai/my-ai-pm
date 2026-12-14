import sys
p='basket_module.js';s=open(p,encoding='utf-8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:60];s=s.replace(a,b)
rep("""function omBrand(m){var s=m.shop||'',hit=omKnownBrands().filter(function(b){return s.indexOf(b)>=0}).sort(function(a,b){return b.length-a.length})[0];return hit||s}""",
"""/* 12/15: 菓/果 and case/spaces don't break a match; a shop named like 「🥯貝果」 falls back to the brand found first in the item names */
function omNorm(x){return String(x||'').replace(/菓/g,'果').replace(/\\s+/g,'').toLowerCase()}
function omBrand(m){var s=omNorm(m.shop),kb=omKnownBrands(),hit=kb.filter(function(b){return s.indexOf(omNorm(b))>=0}).sort(function(a,b){return b.length-a.length})[0];
  if(!hit){var t=omNorm(omItems(m).map(function(x){return x.n}).join(' '));hit=kb.filter(function(b){return t.indexOf(omNorm(b))>=0}).sort(function(a,b){return t.indexOf(omNorm(a))-t.indexOf(omNorm(b))})[0]}
  return hit||m.shop||''}""")
rep("""function omMatches(m){var b=omBrand(m);return Object.keys(ORDERS).map(function(k){return ORDERS[k]}).filter(function(o){return !o.ono&&orderBrand(o)===b&&""",
"""function omMatches(m){var b=omNorm(omBrand(m));return Object.keys(ORDERS).map(function(k){return ORDERS[k]}).filter(function(o){return !o.ono&&omNorm(orderBrand(o))===b&&""")
rep("""function omShopOrder(m){var s=(m.shop||'').trim();if(!s)return '';
  var mb=omBrand(m);var c=Object.keys(ORDERS).filter(function(k){var o=ORDERS[k],sl=(o.seller||'').trim();return sl&&(sl===s||sl===mb||(sl.length>=2&&s.indexOf(sl)>=0))&&""",
"""/* 12/15: a ship mail often carries only the store name; the order mail with the same number tells which brands are in it */
function omShopOrder(m){var sib=m.ono?OM.filter(function(x){return x!==m&&x.ono===m.ono&&x.kind==='order'}):[],all=[m].concat(sib);
  var txt=omNorm(all.map(function(x){return (x.shop||'')+' '+omItems(x).map(function(y){return y.n}).join(' ')}).join(' '));if(!txt)return '';
  var keys=all.map(function(x){return omNorm(omBrand(x))}).filter(Boolean);
  var c=Object.keys(ORDERS).filter(function(k){var o=ORDERS[k],sl=omNorm(o.seller||orderBrand(o));return sl&&(keys.indexOf(sl)>=0||(sl.length>=2&&txt.indexOf(sl)>=0))&&""")
rep("""  hit.forEach(function(k){var o=ORDERS[k];
  if(m.kind==='ship'&&!o.track)""",
"""  hit.forEach(function(k){var o=ORDERS[k];
  if(m.ono&&!o.ono){o.ono=m.ono;var om=OM.filter(function(x){return x.ono===m.ono&&x.kind==='order'})[0];if(om){if(!o.mail)o.mail=om.link;if(!o.url)o.url=om.url;if(!o.total)o.total=om.total;if(!o.store)o.store=om.store}}
  if(m.kind==='ship'&&!o.track)""")
open(p,'w',encoding='utf-8').write(s);print('ok')
