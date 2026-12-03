function parseList(txt){
  var known={};items.forEach(function(it){known[it.brand]=1});
  var secs=[],cur=null,curBrand='';
  var SEC=/台北|高雄|冰箱|冷凍庫|已取|面交|取貨|已抵達|待取|到店|出貨|寄出|運送|配送|寄貨便|交貨便|宅配|超商|7-?11|全家|\d{1,2}\s*\/\s*\d{1,2}/;
  var BAGEL=/貝果|貝體|乳酪|夾心|麵包|酸種|吐司|奶酥|奶蓋|優格|肉鬆|口味|鹼水|迷你|球|司康|可頌|堡/;
  function newSec(label,untitled){var s={label:label,status:pasteSrc.source==='shop'?'fridge':'making',home:pasteSrc.source==='shop'?here:null,date:null,rows:[],untitled:!!untitled};secs.push(s);cur=s;return s}
  function cutPrice(s){var m=s.match(/\s*(?:[@＠$＄]|NT\$?|NTD\s*)\s*(\d+)\s*元?\s*$/i)||s.match(/\s*(\d+)\s*元\s*$/);return m?{v:m[1],s:s.slice(0,m.index).trim()}:null}
  function cutQty(s){var m=s.match(/\s*[\*×xX＊]\s*([\d.]+)\s*(片|顆|根|個|入)?\s*$/)||s.match(/\s+([\d.]+)\s*(片|顆|根|個|入)\s*$/)||s.match(/(?:^|[^\d])([\d.]+)\s*(片|顆|根|個)\s*$/);
    if(!m)return null;var at=m.index+(m[0].length-m[0].replace(/^[^\d\*×xX＊\s]/,'').length);return {q:+m[1],u:m[2]||'',s:s.slice(0,at).trim()}}
  txt.split(/\r?\n/).forEach(function(line){
    var raw=line.trim();if(!raw)return;
    var bullet=/^[\*\-•・·▪︎▫️◦]/.test(raw);
    var numbered=/^(?:\d️?⃣|[①-⑳❶-❿]|\(\d+\)|（\d+）|\d+\s*[.、)）]\s*(?!\d))/.test(raw);
    var l=raw.replace(/^(?:[\*\-•・·▪︎▫️◦]|\d️?⃣|[①-⑳❶-❿]|\(\d+\)|（\d+）|\d+\s*[.、)）](?!\d))\s*/,'').replace(/[:：]\s*$/,'').trim();
    if(!l)return;
    var s=l,q=1,unit='',price='',x;
    var gotQ=false;x=cutQty(s);if(x){q=x.q;unit=x.u;s=x.s;gotQ=true}
    x=cutPrice(s);if(x){price=x.v;s=x.s}
    if(!gotQ){x=cutQty(s);if(x){q=x.q;unit=x.u;s=x.s}}
    var hasNum=!!price||s!==l;
    if(!bullet&&!hasNum){
      if(SEC.test(l)){
        if(cur&&cur.rows.length&&cur.untitled){cur.untitled=false;cur.label=l;applyTitle(cur,l);return}
        if(cur&&!cur.rows.length){cur.label=(cur.untitled?'':cur.label+' ')+l;cur.untitled=false;applyTitle(cur,l);return}
        var sec=newSec(l);sec.status='making';sec.home=null;applyTitle(sec,l);curBrand='';return;
      }
      if(numbered||known[l]||(l.length<=8&&!BAGEL.test(l))){curBrand=l;return}
    }
    if(!s)return;
    if(!cur)newSec('沒有標題',true);
    var brand='',name=s,bm=s.match(/^([^\-－–—:：]{1,12}?)\s*[\-－–—:：]\s*(.+)$/);
    if(bm){var p=bm[1].trim();if(known[p]||/^[A-Za-z0-9 &.']+$/.test(p)||(p.length<=4&&!BAGEL.test(p))){brand=p;name=bm[2].trim()}}
    if(!brand)brand=curBrand;
    var prev=null;items.forEach(function(it){if(!prev&&(norm(it.name)===norm(name)||norm(it.name).indexOf(norm(name))===0||norm(name).indexOf(norm(it.name))===0))prev=it});
    if(!brand&&prev)brand=prev.brand;
    var g=guessCat(name,unit,prev);
    cur.rows.push({brand:brand||'未填',name:name,qty:q,cat:g.cat,guess:g.guess,price:price});
  });
  return secs.filter(function(s){return s.rows.length});
}
