/* ---------- 12/3 全家 tracking ----------
   Some sellers ship by 全家 店到店, not 7-11 交貨便. An order whose 取貨 cell starts with 全家 shows 取貨「全家 …」 (no 7-11 prefix)
   and its 查貨態 opens the FamiPort query page (copying the number). A 交貨便／物流單號 alone is now enough to show the 貨態 block.
   One-off: she sent 三明治自己來's 物流編號 16356186259 (全家) on 12/3; put it on that open order until it arrives; a number means it was sent, so 寄出 = the order's 出貨日 if none. Idempotent, so a page
   left open elsewhere that saves the old row only delays it to the next load; no localStorage needed.
   12/4: she had already moved it to 待取貨 (arrived) on 12/2, so the number never attached; now also fills orders waiting at the store.
   12/4: its ✉ link pointed at the shop's 訂單查詢驗證碼 mail (no order number in it) — unlink that one mail.
   12/4: its 到店日 said 12/2 (= 出貨日, from moving the card by hand); she says the 全家 到店 notice came 12/4 → 12/4. */
var FAMI_URL='https://fmec.famiport.com.tw/FP_Entrance/QueryBox';
function omFami(o){return /^全家/.test(String(o&&o.store||''))}
var _omDetF=omDetail;omDetail=function(o){var h=_omDetF(o);if(!h||!omFami(o))return h;
  return h.replace('<dt>取貨</dt><dd>7-11 ','<dt>取貨</dt><dd>').replace('href="'+TRACK_URL+'"','href="'+FAMI_URL+'"').replace('🔍 查貨態（複製單號）','🔍 查全家貨態（複製單號）').replace('<dt>交貨便單號</dt>','<dt>物流編號</dt>')};
function famiFill(){if(isoD(TODAY)>'2026-12-20')return 0;var n=0;
  Object.keys(ORDERS).forEach(function(k){var o=ORDERS[k];if(!o)return;if(/三明治自己來|辣三/.test(o.seller||'')&&o.arrived&&o.arrivedOn==='2026-12-02'&&o.date==='2026-12-02'){o.arrivedOn='2026-12-04';n++}if(/三明治自己來|辣三/.test(o.seller||'')&&/ACUX6DP9zmCVEC7APEKFNibPmE2d9CIjxPFObmQ/.test(o.mail||'')){o.mail='';n++}if(o.track)return;
    if(!/三明治自己來|辣三/.test(o.seller||''))return;
    if(!items.some(function(x){return x.order===k&&(x.status==='making'||x.status==='shipping')}))return;
    o.track='16356186259';if(!o.store)o.store='全家';if(!o.sentOn&&o.date&&o.date<=isoD(TODAY))o.sentOn=o.date;n++});
  return n}
var _famiImp=importState;importState=function(s){var r=_famiImp.apply(this,arguments);if(famiFill()){try{scheduleSave()}catch(_){}}return r};
