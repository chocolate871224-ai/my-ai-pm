/* ---------- 12/2 心得筆記本: real categories, right units, a place to set 會回購 ---------- */
// 1. A note that isn't linked to a freezer bagel and has no category goes to 「還沒分類」 instead of being quietly put in 其他
var NB_NONE={id:'none',label:'還沒分類',emoji:'❓',color:'#9aa0a6',per:1,unit:'顆'};
var _catNb=cat;cat=function(id){return id==='none'?NB_NONE:_catNb(id)};
eCat=function(e){var it=e.id&&byId(e.id);if(e.cat)return e.cat;if(it&&it.cat)return it.cat;if(/[（(]\s*\d+(\.\d+)?\s*片\s*[）)]|酸種.*片/.test(e.n||''))return 'slice';return 'none'};
var _nbTitle=nbTitle;nbTitle=function(k){return nbGroup==='cat'&&k==='none'?'<span class="nb-gi">❓</span>還沒分類':_nbTitle(k)};
// 2. The amount is shown once, in the category's unit: 「吃了 半顆」「吃了 1 片」; the name loses its own 「（半顆）」
function nbName(n){return String(n||'').replace(/\s*[（(]\s*(半[顆個片]|\d+(\.\d+)?\s*[顆個片])\s*[）)]\s*/g,'').trim()||n}
function nbAmt(e){var u=cat(eCat(e)).unit;return e.per===.5?'半'+u:fmt(e.per||1)+' '+u}
var _nbCard=nbCard;nbCard=function(x){var e=x.e,i=x.i,h=_nbCard(x);
  h=h.replace(/吃了 [^<]*<\/span>/,'吃了 '+nbAmt(e)+'</span>');
  if(e.rebuy)h=h.replace('<div class="nb-tags">','<div class="nb-tags"><span class="nb-rb rb-'+(e.rebuy==='會'?'y':e.rebuy==='不會'?'n':'m')+'">'+(e.rebuy==='會'?'會回購':e.rebuy==='不會'?'不回購':'再想想')+'</span>');
  if(eCat(e)==='none')h=h.replace('</article>','<div class="nb-pick"><span>這篇是哪一種？</span>'+CATS.map(function(c){return '<button type="button" data-nbcat="'+i+'" data-v="'+c.id+'"><span class="nb-pi">'+catIco(c)+'</span>'+esc(c.label)+'</button>'}).join('')+'</div></article>');
  return h};
var _nbHTML=notebookHTML;notebookHTML=function(){var h=_nbHTML();eaten.forEach(function(e){var a=esc(e.n),b=esc(nbName(e.n));if(a!==b)h=h.split('>'+a+'<').join('>'+b+'<')});return h};
document.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('[data-nbcat]');if(!b)return;ev.stopPropagation();var e=eaten[+b.dataset.nbcat];if(!e)return;
  snap('種類 '+e.n);e.cat=b.dataset.v;render();toast('「'+nbName(e.n)+'」放進'+cat(e.cat).label,true)},true);
// 3. 會回購嗎 in the review sheet (the 一覽表 column finally gets filled)
var _rsNb=reviewSheet;reviewSheet=function(i){_rsNb(i);var e=eaten[i];if(!e||!fx)return;
  // the picture always follows the category actually saved (it used to guess from the name)
  var ico=fx.querySelector('.rv-ico'),c0=cat(eCat(e));if(ico&&!e.photo){ico.style.background=c0.color+'26';var f0=ico.firstElementChild;if(f0&&!f0.classList.contains('rv-cam')){var tw=document.createElement('div');tw.innerHTML=c0.id==='none'?'<span class="e">❓</span>':catIco(c0);if(tw.firstElementChild)f0.replaceWith(tw.firstElementChild)}}
  // 種類 buttons use the same bagel pictures as the cards (they used plain emoji)
  var deco=function(){if(!fx)return;fx.querySelectorAll('[data-rvcat]').forEach(function(b){if(b.querySelector('.nb-pi'))return;var c=cat(b.dataset.rvcat);b.innerHTML='<span class="nb-pi">'+catIco(c)+'</span>'+esc(c.label)})};
  deco();fx.addEventListener('click',function(){setTimeout(deco,0)});
  var stars=fx.querySelector('.big-stars');var host=stars&&stars.parentNode;if(!host)return;
  var row=document.createElement('div');row.className='rv-cat rv-rb';
  var draw=function(){row.innerHTML='<h3>會回購嗎</h3><div class="rv-cats" role="group" aria-label="會回購嗎">'+['會','再想想','不會'].map(function(v){return '<button type="button" data-rvrb="'+v+'" aria-pressed="'+(e.rebuy===v)+'">'+v+'</button>'}).join('')+'</div>'};
  draw();host.parentNode.insertBefore(row,host.nextSibling);
  row.addEventListener('click',function(ev){var b=ev.target.closest('[data-rvrb]');if(!b)return;snap('回購 '+e.n);var v=b.dataset.rvrb;e.rebuy=e.rebuy===v?'':v;draw();render()})};
/* 12/2 a note keeps its own category, so it never depends on the bread still being in the list.
   Notes moved over from the old sheet (11/24) had no linked bread -> guess from the same shop's bread with a similar name. */
function nbCommon(a,b){var best=0;for(var i=0;i<a.length;i++)for(var j=i+best+1;j<=a.length;j++){if(b.indexOf(a.slice(i,j))>=0)best=j-i;else break}return best}
function nbGuessCat(e){var n=nbName(e.n||''),hit=null,top=1;
  items.forEach(function(it){if(!it.cat||it.brand!==e.b)return;var s=nbCommon(n,nbName(it.name||''));
    if(s>top){top=s;hit=it.cat}else if(s===top&&hit&&hit!==it.cat)hit='?'});
  return hit&&hit!=='?'?hit:null}
var _nzCat=normalize;normalize=function(){_nzCat();(eaten||[]).forEach(function(e){if(e.cat)return;
  var it=e.id&&byId(e.id);if(it&&it.cat){e.cat=it.cat;return}
  if(/[（(]\s*\d+(\.\d+)?\s*片\s*[）)]|酸種.*片/.test(e.n||'')){e.cat='slice';return}
  var g=nbGuessCat(e);if(g)e.cat=g})};
