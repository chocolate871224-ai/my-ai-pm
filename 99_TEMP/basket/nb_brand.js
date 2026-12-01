/* ---------- 12/2 brand picker: our own list instead of the browser's white datalist ---------- */
function bpClean(n){return String(n||'').replace(/\s*<?https?:\/\/\S*>?/g,'').trim()}
function bpBrands(){var c={};items.forEach(function(it){if(it.brand)c[it.brand]=(c[it.brand]||0)+1});
  Object.keys(ORDERS).forEach(function(k){var b=ORDERS[k].seller||ORDERS[k].brand;if(b&&c[b]==null)c[b]=0});
  return Object.keys(c).filter(function(b){return bpClean(b)}).sort(function(a,b){return c[b]-c[a]})}
var bpEl=null,bpIn=null,bpTyped=false;
function bpClose(){if(bpEl){bpEl.remove();bpEl=null}bpIn=null}
function bpDraw(){if(!bpIn)return;var q=bpTyped?bpIn.value.trim().toLowerCase():'',all=bpBrands(),seen={},list=[];
  all.forEach(function(b){var n=bpClean(b);if(seen[n])return;seen[n]=1;if(!q||n.toLowerCase().indexOf(q)>=0)list.push(n)});
  var exact=list.some(function(n){return n.toLowerCase()===q});
  var h=list.slice(0,30).map(function(n){return '<button type="button" class="bp-row" data-bp="'+esc(n)+'"'+(n===bpIn.value.trim()?' aria-pressed="true"':'')+'>'+brandChip(n,1)+'</button>'}).join('');
  if(q&&!exact)h+='<button type="button" class="bp-row bp-new" data-bp="'+esc(bpIn.value.trim())+'">＋ 新品牌「'+esc(bpIn.value.trim())+'」</button>';
  if(!h)h='<div class="bp-empty">打字就能新增品牌</div>';
  if(!bpEl){bpEl=document.createElement('div');bpEl.className='bp';bpEl.setAttribute('role','listbox');document.body.appendChild(bpEl)}
  bpEl.innerHTML=h;var r=bpIn.getBoundingClientRect(),below=innerHeight-r.bottom;
  bpEl.style.left=r.left+'px';bpEl.style.width=r.width+'px';
  if(below<220&&r.top>below){bpEl.style.top='';bpEl.style.bottom=(innerHeight-r.top+6)+'px';bpEl.style.maxHeight=Math.min(280,r.top-16)+'px'}
  else{bpEl.style.bottom='';bpEl.style.top=(r.bottom+6)+'px';bpEl.style.maxHeight=Math.min(280,below-16)+'px'}}
document.addEventListener('focusin',function(e){var t=e.target;if(!(t.matches&&t.matches('input[data-ef="brand"],input[list="brandList"],input[list="brandList2"]')))return;
  t.removeAttribute('list');t.setAttribute('autocomplete','off');bpIn=t;bpTyped=false;bpDraw()});
document.addEventListener('input',function(e){if(e.target===bpIn){bpTyped=true;bpDraw()}});
document.addEventListener('mousedown',function(e){if(bpEl&&bpEl.contains(e.target))e.preventDefault()},true);
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-bp]');
  if(b&&bpIn){var inp=bpIn;inp.value=b.dataset.bp;bpClose();inp.dispatchEvent(new Event('input',{bubbles:true}));inp.dispatchEvent(new Event('change',{bubbles:true}));inp.blur();return}
  if(bpEl&&e.target!==bpIn)bpClose()});
document.addEventListener('focusout',function(e){if(e.target===bpIn)setTimeout(function(){if(document.activeElement!==bpIn)bpClose()},120)});
document.addEventListener('scroll',function(e){if(bpEl&&!bpEl.contains(e.target))bpDraw()},true);
/* 12/2 guard: a shop name never carries a URL. Clean it where it enters (pasted order) and on every load (old data) */
var _omBrand0=omBrand;omBrand=function(m){return bpClean(_omBrand0(m))};
var _normalize0=normalize;normalize=function(){_normalize0();
  items.forEach(function(it){if(it.brand)it.brand=bpClean(it.brand)});
  Object.keys(ORDERS).forEach(function(k){var o=ORDERS[k];if(o.seller)o.seller=bpClean(o.seller);if(o.brand)o.brand=bpClean(o.brand)});
  (eaten||[]).forEach(function(e){if(e.brand)e.brand=bpClean(e.brand)})};
