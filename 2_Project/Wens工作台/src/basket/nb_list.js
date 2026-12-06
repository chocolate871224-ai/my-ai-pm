/* ---------- 12/3 心得筆記本: one list for phone and desktop (mockup 心得筆記本改版, approved 12/3) ----------
   - no card frames: one row per note, thin line between rows; desktop shows two columns of the same rows
   - row = brand logo | name + 「店家 · 日期 · 吃了 X」 | stars + 會回購/再想想/不回購, note clamped to 2 lines, photo as a thumbnail
   - the three switches (group / sort / card-table) become one 「排序」 button next to search; no table view any more
   - group titles are a coloured bar in the category colour that sticks to the top while scrolling; no average score
   - tapping a row opens the existing review sheet (unchanged); tapping the thumbnail shows the photo large */
var nlMenu=false,nlBox=null;
var NL_GROUP=[['cat','依種類'],['date','依日期'],['brand','依品牌']],NL_SORT=[['new','最近吃的'],['rate','評分高']];
var NL_PAL=['#8a6d4b','#5b7f9e','#7a5c9e','#4e8a6a','#a0574f','#6b7280','#8f7a2e','#3f7d8c'];
function nlHue(s){var h=0;s=String(s||'');for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return NL_PAL[h%NL_PAL.length]}
function nlShop(b){return typeof bpClean==='function'?bpClean(b):String(b||'').trim()}
function nlLogo(b){var n=nlShop(b),s=n&&typeof brandLogoSrc==='function'?brandLogoSrc(b):'',ch=esc((n||'?').charAt(0));
  var fb='<span class="nl-logo nl-lt" style="background:'+nlHue(n)+'" aria-hidden="true">'+ch+'</span>';
  return s?'<span class="nl-logo nl-li" aria-hidden="true" data-ch="'+ch+'" data-c="'+nlHue(n)+'"><img src="'+esc(s)+'" alt="" loading="lazy" referrerpolicy="no-referrer"></span>':fb}
// a logo that fails to load falls back to the coloured letter
document.addEventListener('error',function(e){var im=e.target;if(!im||im.tagName!=='IMG')return;var w=im.parentNode;if(!w||!w.classList||!w.classList.contains('nl-li'))return;
  w.classList.remove('nl-li');w.classList.add('nl-lt');w.style.background=w.dataset.c;w.textContent=w.dataset.ch},true);
/* 12/3 回購 has four answers (her words); old 會／再想想／不會 are moved over once on load and saved back */
/* 12/7 her six answers, best first: her five new ones (湊單可買 is the one she added) + 沒記憶點 kept. The 12/3 four (and the very
   old three) are moved over on load: 會想補貨→看到就補, 吃過就好→吃一次, 難吃→狗都不吃; 沒記憶點 keeps its name */
var NL_RB=['看到就補','湊單可買','不吃小可','沒記憶點','吃一次','狗都不吃'],NL_RB_OLD={'會':'看到就補','再想想':'吃一次','不會':'沒記憶點','會想補貨':'看到就補','吃過就好':'吃一次','難吃':'狗都不吃'},NL_RB_CLS=['y','b','m','n','o','x'];
var _nzRb=normalize;normalize=function(){_nzRb();(eaten||[]).forEach(function(e){if(e.rebuy&&NL_RB_OLD[e.rebuy])e.rebuy=NL_RB_OLD[e.rebuy]})};
function nlRb(v){var i=NL_RB.indexOf(v);return i<0?'':'<span class="nl-tag '+NL_RB_CLS[i]+'">'+v+'</span>'}
function nlRow(x){var e=x.e,i=x.i,shop=nlShop(e.b),d=/^\d/.test(e.d||'')?e.d:'',meta=[shop,d,'吃了 '+nbAmt(e)].filter(String).join(' · ');
  var h='<article class="nl-e'+(e.photo?' ph':'')+'" data-review="'+i+'" role="button" tabindex="0" aria-label="'+esc(nbName(e.n))+'，打開心得">'+nlLogo(e.b)+
    '<div class="nl-t"><b>'+esc(nbName(e.n))+'</b><span class="nl-meta">'+esc(meta)+'</span></div>'+
    '<div class="nl-r">'+nbStars(e.r)+nlRb(e.rebuy)+'</div>'+
    (e.note?'<p class="nl-note">'+esc(e.note)+'</p>':'<p class="nl-note nl-empty">✎ 寫幾句心得</p>')+
    (e.photo?'<button type="button" class="nl-thumb" data-nlph="'+i+'" aria-label="看'+esc(nbName(e.n))+'的照片"><img src="'+e.photo+'" alt=""></button>':'');
  if(eCat(e)==='none')h+='<div class="nb-pick nl-pick"><span>這篇是哪一種？</span>'+CATS.map(function(c){return '<button type="button" data-nbcat="'+i+'" data-v="'+c.id+'"><span class="nb-pi">'+catIco(c)+'</span>'+esc(c.label)+'</button>'}).join('')+'</div>';
  return h+'</article>'}
function nlSortLabel(){var g=NL_GROUP.filter(function(t){return t[0]===nbGroup})[0],s=NL_SORT.filter(function(t){return t[0]===nbSort})[0];return (g?g[1]:'依種類')+' · '+(s?s[1].replace('吃的',''):'最近')}
function nlMenuHTML(){if(!nlMenu)return '';var opt=function(k,list,cur){return list.map(function(t){return '<button type="button" role="menuitemradio" class="nl-opt" data-nl'+k+'="'+t[0]+'" aria-checked="'+(cur===t[0])+'">'+t[1]+'</button>'}).join('')};
  return '<div class="nl-menu" role="menu" aria-label="排序"><div class="nl-mh">分組</div>'+opt('g',NL_GROUP,nbGroup)+'<div class="nl-mh">排序</div>'+opt('s',NL_SORT,nbSort)+'</div>'}
notebookHTML=function(){
  var all=[];eaten.forEach(function(e,i){if(!e.gift)all.push({e:e,i:i})});
  var counts={},order=[];all.forEach(function(x){var k=nbKey(x.e);if(!(k in counts)){counts[k]=0;order.push(k)}counts[k]++});
  if(nbGroup==='cat')order.sort(function(a,b){var ia=CATS.findIndex(function(c){return c.id===a}),ib=CATS.findIndex(function(c){return c.id===b});return (ia<0?99:ia)-(ib<0?99:ib)});
  else if(nbGroup==='brand')order.sort(function(a,b){return counts[b]-counts[a]});else order.sort(function(a,b){return (+b)-(+a)});
  if(nbPick!=='all'&&!(nbPick in counts))nbPick='all';
  var q=nbQ.trim().toLowerCase(),list=all.filter(function(x){return (nbPick==='all'||nbKey(x.e)===nbPick)&&(!q||(x.e.n+x.e.b+(x.e.note||'')).toLowerCase().indexOf(q)>=0)});
  list.sort(nbSort==='rate'?function(a,b){return (+b.e.r||0)-(+a.e.r||0)||eKey(b.e)-eKey(a.e)}:function(a,b){return eKey(b.e)-eKey(a.e)});
  var h='<section class="sec nb nl"><div class="nl-bar"><div class="nl-cats" role="group" aria-label="只看">'+
    '<button type="button" class="nl-cat" data-nbp="all" aria-pressed="'+(nbPick==='all')+'">全部<i>'+all.length+'</i></button>'+
    order.map(function(k){return '<button type="button" class="nl-cat" data-nbp="'+esc(k)+'" aria-pressed="'+(nbPick===k)+'">'+nbTitle(k)+'<i>'+counts[k]+'</i></button>'}).join('')+'</div>'+
    '<div class="nl-row2"><input class="nl-q" id="nbQ" type="search" value="'+esc(nbQ)+'" placeholder="🔍 搜尋品名、品牌或心得" aria-label="搜尋心得" enterkeyhint="search">'+
    '<div class="nl-sortw"><button type="button" class="nl-sortb" data-nlmenu aria-haspopup="menu" aria-expanded="'+nlMenu+'">'+nlSortLabel()+' <span aria-hidden="true">▾</span></button>'+nlMenuHTML()+'</div></div></div>';
  if(!list.length)return h+'<div class="card note">'+(all.length?'沒有符合的心得。':'還沒有吃掉的紀錄。從冷凍庫把貝果拖到 😋，就會出現在這裡。')+'</div></section>';
  var groups={},go=[];list.forEach(function(x){var k=nbKey(x.e);if(!groups[k]){groups[k]=[];go.push(k)}groups[k].push(x)});
  go.sort(function(a,b){return order.indexOf(a)-order.indexOf(b)});
  go.forEach(function(k){var c=nbGroup==='cat'?cat(k).color:'var(--em)';
    h+='<div class="nl-grp"><div class="nl-sec" style="--c:'+c+'"><span class="nl-st">'+nbTitle(k)+'</span><small>'+groups[k].length+' 篇</small></div><div class="nl-list">'+groups[k].map(nlRow).join('')+'</div></div>'});
  setTimeout(nlTop,0);return h+'</section>'};
// the group bar sticks just under the page's own sticky top bar (header.top), whatever its height on this device
function nlTop(){var t=document.querySelector('header.top');document.documentElement.style.setProperty('--nl-top',(t?Math.round(t.getBoundingClientRect().height):0)+'px')}
addEventListener('resize',nlTop);
// the old phone switch wrapper and card/table toggles are gone; keep sort + group state
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-nlmenu],[data-nlg],[data-nls],[data-nlph]');
  if(t&&t.dataset.nlph!=null){e.stopPropagation();var en=eaten[+t.dataset.nlph];if(en&&en.photo)nlShow(en);return}
  if(t&&t.hasAttribute('data-nlmenu')){e.stopPropagation();nlMenu=!nlMenu;render();var m=document.querySelector('.nl-menu [aria-checked="true"]');if(m)m.focus();return}
  if(t&&t.dataset.nlg){e.stopPropagation();nbGroup=t.dataset.nlg;nbPick='all';nlMenu=false;render();return}
  if(t&&t.dataset.nls){e.stopPropagation();nbSort=t.dataset.nls;nlMenu=false;render();return}
  // a tap outside the open menu only closes it (it does not also open a note underneath)
  if(nlMenu&&!(e.target.closest&&e.target.closest('.nl-menu'))){e.stopPropagation();e.preventDefault();nlMenu=false;render()}},true);
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'&&nlBox){nlClose();return}
  if(e.key==='Escape'&&nlMenu){nlMenu=false;render();var b=document.querySelector('[data-nlmenu]');if(b)b.focus();return}
  var c=e.target.closest&&e.target.closest('.nl-e[data-review]');if(c&&e.target===c&&(e.key==='Enter'||e.key===' ')){e.preventDefault();reviewSheet(+c.dataset.review)}});
function nlClose(){if(nlBox){nlBox.remove();nlBox=null}}
function nlShow(en){nlClose();nlBox=document.createElement('div');nlBox.className='nl-lb';nlBox.setAttribute('role','dialog');nlBox.setAttribute('aria-label',nbName(en.n)+'的照片');
  nlBox.innerHTML='<img src="'+en.photo+'" alt="'+esc(nbName(en.n))+'的照片"><button type="button" class="nl-lbx" aria-label="關閉">✕</button>';
  nlBox.addEventListener('click',nlClose);document.body.appendChild(nlBox);nlBox.querySelector('.nl-lbx').focus()}

/* 12/3 she couldn't enlarge her photo: in the open review the photo only opened 換照片.
   Tapping the photo now shows it large (same viewer as the list thumbnail); the 換照片 strip still changes it. */
var nlRvI=-1,_nlRs=reviewSheet;reviewSheet=function(i){nlRvI=i;return _nlRs.apply(this,arguments)};
document.addEventListener('click',function(ev){var im=ev.target.closest&&ev.target.closest('.rv-ico.has>img');if(!im)return;
  var en=eaten[nlRvI];if(!en||!en.photo)return;ev.preventDefault();ev.stopPropagation();nlShow(en)},true);
