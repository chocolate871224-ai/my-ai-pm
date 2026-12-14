p='99_TEMP/basket/basket_module.js';s=open(p,encoding='utf-8').read()
i=s.index("function omShopOrder(m){");j=s.index("function omApply(){")
new="""function omShopOrder(m){var sib=m.ono?OM.filter(function(x){return x!==m&&x.ono===m.ono&&x.kind==='order'}):[],all=[m].concat(sib);
  var txt=omNorm(all.map(function(x){return (x.shop||'')+' '+omItems(x).map(function(y){return y.n}).join(' ')}).join(' '));if(!txt)return [];
  var keys=all.map(function(x){return omNorm(omBrand(x))}).filter(Boolean);
  function omDays(a,b){return Math.round((Date.parse(a)-Date.parse(b))/864e5)}
  /* one combined parcel (e.g. a group buyer's 「手夫+yolan」) reaches the oldest open card of each brand in it */
  var best={};Object.keys(ORDERS).forEach(function(k){var o=ORDERS[k];if(o.arrived||(o.ono&&m.ono&&o.ono!==m.ono)||(o.date&&m.d&&omDays(m.d,o.date)<-14))return;
    var cb=[o.seller].concat(items.filter(function(it){return it.order===k}).map(function(it){return it.brand})).map(omNorm).filter(function(x,i,a){return x&&a.indexOf(x)===i});
    cb.forEach(function(b){if(keys.indexOf(b)<0&&!(b.length>=2&&txt.indexOf(b)>=0))return;if(!best[b]||(o.date||'')<(ORDERS[best[b]].date||''))best[b]=k})});
  return Object.keys(best).map(function(b){return best[b]}).filter(function(k,i,a){return a.indexOf(k)===i})}
"""
s=s[:i]+new+s[j:]
a="if(!hit.length){var so=omShopOrder(m);if(so)hit=[so]}"
assert s.count(a)==1
s=s.replace(a,"if(!hit.length)hit=omShopOrder(m);")
open(p,'w',encoding='utf-8').write(s);print('ok')
