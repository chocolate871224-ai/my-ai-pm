/* ---------- 12/3 併單 (approved 12/3, mockup V8DhR1yJvxxHnLJ2Kw8C9N) ----------
   Two orders that come together (same shop ordered twice, shipped in one box) show as one card.
   Nothing is moved: the joined order keeps its own items, 訂單編號, 交貨便單號, 原信 — it only gets a mark in its 平台 cell,
   「併:<main id>|<its 運費>|<its old 平台>」, so the sheet needs no new column. Cards group items under the main order,
   到店了／放進冷凍庫／整筆刪除 act on the whole card, 運費 counts once (the joined order's 運費 is parked in the mark),
   and 拆回兩筆 clears the mark and puts 運費／平台 back. */
function mgOf(o){var p=o&&o.platform;return typeof p==='string'&&p.indexOf('併:')===0?p.slice(2).split('|')[0]:''}
function mgRoot(id){var o=ORDERS[id],d=mgOf(o);return d&&ORDERS[d]?d:id}
function mgKids(id){return Object.keys(ORDERS).filter(function(k){return k!==id&&mgOf(ORDERS[k])===id})}
function mgPlain(o){if(!mgOf(o))return o;var c={};for(var k in o)c[k]=o[k];c.platform=o.platform.split('|').slice(2).join('|');return c}
function mgUnmark(o){var p=o.platform.split('|');o.fee=Number(p[1])||0;o.platform=p.slice(2).join('|')}
var _mgWho=whoTxt;whoTxt=function(o){return _mgWho(mgPlain(o))};
var _mgWhoH=whoHTML;whoHTML=function(o){return _mgWhoH(mgPlain(o))};
// 到店了 on the card marks the joined orders as arrived too
var _mgMove=oMove;oMove=function(k,from,to,cx,cy){var r=_mgMove.apply(this,arguments);
  if(to==='shipping'){var a=ORDERS[k];mgKids(k).forEach(function(c){var o=ORDERS[c];if(o&&a&&a.arrived){o.arrived=true;o.arrivedOn=a.arrivedOn}})}return r};

function mgLive(k,stage){return items.filter(function(x){return x.order&&mgRoot(x.order)===k&&(stage?x.status===stage:(x.status==='making'||x.status==='shipping'))})}
function mgName(o){return o.seller||orderLabel(o)||'未命名訂單'}
/* 12/3 (later) after merging she lost each parcel's tracking: the card only drew the main order's 貨態.
   A merged card now shows one block per parcel (第 1 筆／第 2 筆): its own 貨態 steps, 單號, 取件期限, 查貨態 link and its own items.
   Folded, the card shows the most urgent parcel: earliest 取件期限 first, then a parcel already sent. */
function mgItemRow(it){return '<button type="button" class="oc-it" data-oit="'+it.id+'"><img src="'+catImg(it.cat)+'" alt=""><span class="nm">'+esc(it.name)+'</span><span class="q">'+fmt(it.qty)+' '+iu(it)+'</span></button>'}
function mgMeta(all,st){var due=all.filter(function(x){return x.due&&x.arrived}).sort(function(a,b){return a.due<b.due?-1:1})[0];
  if(due)return '<span class="oc-meta go">⏰ '+md(parseD(due.due))+' 前取件</span>';
  if(st.id==='making'){var s=all.filter(function(x){return x.sentOn&&!meetup(x)}).sort(function(a,b){return a.sentOn<b.sentOn?1:-1})[0];
    if(s)return '<span class="oc-meta go">🚚 '+md(parseD(s.sentOn))+' 已寄出</span>'}
  return ''}
var _mgCard=ocardHTML;ocardHTML=function(o,list,st){var h=_mgCard(o,list,st);if(!o||o.id==='none'||oedit===o.id)return h;
  var kids=mgKids(o.id);
  if(!kids.length){if(!oexp[o.id])return h;return h.slice(0,-6)+'<div class="mg-row"><button type="button" class="mini mg-btn" data-mgopen="'+o.id+'|'+st.id+'"><span class="e" aria-hidden="true">🔗</span> 併單</button></div></div>'}
  var all=[o].concat(kids.map(function(k){return ORDERS[k]})),here=all.filter(function(x){return list.some(function(it){return it.order===x.id})||!items.some(function(it){return it.order===x.id})});
  h=h.replace('<span class="oc-tag','<span class="mg-tag">併 '+all.length+' 筆</span><span class="oc-tag');
  if(!/om-chip/.test(h)&&all.some(function(x){return x.ono||x.mail}))h=h.replace('<span class="mg-tag">','<span class="om-chip">✉ 已連信</span><span class="mg-tag">');
  var mm=mgMeta(here.length?here:all,st);if(mm)h=h.replace(/<span class="oc-meta[^"]*">[\s\S]*?<\/span>/,mm);
  if(!oexp[o.id])return h;
  // swap the single 貨態 + item list for one block per parcel
  var old=omDetail(o)+'<div class="oc-items">'+list.map(mgItemRow).join('')+'</div>';
  // 12/3 she wants one item list, not split per parcel: each parcel's 貨態 stacked on top, then all items together
  /* 12/16: orders in one parcel (same order no. / tracking no.) show their 貨態 once, the fullest one */
  var seen={},pk=[];here.forEach(function(x){var d=omDetail(x);if(!d)return;var k=x.ono||x.track||x.id;if(seen[k]===undefined){seen[k]=pk.length;pk.push(d)}else if(d.length>pk[seen[k]].length)pk[seen[k]]=d});
  var blocks=pk.map(function(d){return '<section class="mg-par">'+d+'</section>'}).join('')+
    '<div class="oc-items">'+list.map(mgItemRow).join('')+'</div>';
  if(h.indexOf(old)>=0)h=h.replace(old,blocks);else h=h.slice(0,-6)+blocks+'</div>';
  var row='<div class="mg-row"><div class="mg-info">運費只算一次</div><button type="button" class="mini mg-btn" data-mgopen="'+o.id+'|'+st.id+'"><span class="e" aria-hidden="true">🔗</span> 併單</button>'+
    '<button type="button" class="mini mg-btn" data-mgsplit="'+o.id+'"><span class="e" aria-hidden="true">✂️</span> 拆回 '+all.length+' 筆</button></div>';
  return h.slice(0,-6)+row+'</div>'};

/* picker: bottom sheet on the phone, centred panel on a computer */
var mgSel=null,mgBox=null;
function mgClose(){if(mgBox){mgBox.remove();mgBox=null}mgSel=null}
function mgPick(k,stage){mgClose();var me=ORDERS[k];if(!me)return;var mb=orderBrand(me);
  var cand=Object.keys(ORDERS).filter(function(c){return c!==k&&!mgOf(ORDERS[c])&&mgLive(c,stage).length})
    .sort(function(a,b){return (orderBrand(ORDERS[b])===mb)-(orderBrand(ORDERS[a])===mb)});
  mgBox=document.createElement('div');mgBox.className='mg-wrap';
  var rows=cand.map(function(c){var o=ORDERS[c],its=mgLive(c,stage),same=orderBrand(o)===mb;
    return '<button type="button" class="mg-pick" data-mgpick="'+c+'" aria-pressed="false"><span class="mg-tx">'+(same?'<span class="mg-same">同一家</span>':'')+
      '<b>'+esc(mgName(o))+'</b><small>'+esc(its.slice(0,3).map(function(x){return x.name+' ×'+fmt(x.qty)}).join('、')+(its.length>3?'…':''))+(o.date?' · '+md(parseD(o.date))+' 出貨':'')+'</small></span><span class="mg-ck" aria-hidden="true"></span></button>'}).join('');
  mgBox.innerHTML='<div class="mg-scrim" data-mgclose></div><div class="mg-sh" role="dialog" aria-modal="true" aria-label="併單"><div class="mg-hd"><h3>要把哪一筆併進「'+esc(mgName(me))+'」？</h3><button type="button" class="mg-x" data-mgclose aria-label="關閉">✕</button></div>'+
    (rows?'<div class="mg-list">'+rows+'</div><button type="button" class="btn primary mg-go" data-mggo="'+k+'" disabled>併成一筆</button><p class="mg-note">只列同一欄（'+(stage==='making'?'製作中':'待取貨')+'）的訂單。</p>'
      :'<p class="mg-note">同一欄沒有別的訂單可以併。</p>')+'</div>';
  document.body.appendChild(mgBox);var f=mgBox.querySelector('.mg-pick')||mgBox.querySelector('.mg-x');if(f)f.focus()}
function mgDo(dst,src){var a=ORDERS[dst],b=ORDERS[src];if(!a||!b||dst===src)return;snap('併單 '+mgName(a));
  var mark=function(o){o.platform='併:'+dst+'|'+(Number(o.fee)||0)+'|'+(o.platform||'');o.fee=0};
  mgKids(src).forEach(function(c){var o=ORDERS[c];mgUnmark(o);mark(o)});mark(b);
  oexp[dst]=1;mgClose();render();scheduleSave();toast('🔗 併成一筆：'+mgName(a),true)}
function mgSplit(dst){var kids=mgKids(dst);if(!kids.length)return;snap('拆回 '+mgName(ORDERS[dst]));
  kids.forEach(function(c){mgUnmark(ORDERS[c])});render();scheduleSave();toast('✂️ 拆回 '+(kids.length+1)+' 筆',true)}
addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-mgopen],[data-mgsplit],[data-mgpick],[data-mggo],[data-mgclose]');if(!t)return;
  e.preventDefault();e.stopPropagation();var d=t.dataset;
  if(d.mgopen){var p=d.mgopen.split('|');mgPick(p[0],p[1]);return}
  if(d.mgsplit){mgSplit(d.mgsplit);return}
  if(d.mgpick){mgSel=d.mgpick;[].forEach.call(mgBox.querySelectorAll('[data-mgpick]'),function(b){b.setAttribute('aria-pressed',String(b===t))});mgBox.querySelector('[data-mggo]').disabled=false;return}
  if(d.mggo){if(mgSel)mgDo(d.mggo,mgSel);return}
  if(d.mgclose!==undefined)mgClose()},true);
document.addEventListener('keydown',function(e){if(mgBox&&e.key==='Escape'){e.preventDefault();mgClose()}});

/* 12/3 「併單後的品項沒有辦法刪掉」: the ✎ edit form only let her change 數量, with no way to drop one item (only 整筆刪).
   Each row now ends with 🗑: first tap arms it (「刪？」), second tap removes that item, with 復原 on the toast. Works for any order,
   merged or not; a merged card's form lists both orders' items, so this deletes from whichever order the item belongs to. */
var oeDelArm=null;
var _oeHTML=oeditHTML;oeditHTML=function(o,list,st){var h=_oeHTML(o,list,st);
  list.forEach(function(it){var a=oeDelArm===it.id;
    h=h.replace(new RegExp('(data-oq="'+it.id+'"[^>]*><span class="u">[^<]*</span>)</div>'),'$1<button type="button" class="oe-del'+(a?' on':'')+'" data-oidel="'+it.id+'" aria-label="'+(a?'確定刪掉 ':'刪掉 ')+esc(it.name)+'">'+(a?'刪？':'🗑')+'</button></div>')});
  return h};
addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-oidel]');if(!t)return;e.preventDefault();e.stopPropagation();
  var id=t.dataset.oidel,it=byId(id);if(!it)return;
  if(oeDelArm!==id){oeDelArm=id;render();return}
  oeDelArm=null;snap('刪除 '+it.name);items.splice(items.indexOf(it),1);delete oSel[id];render();scheduleSave();toast('已刪除：'+it.name,true)},true);
