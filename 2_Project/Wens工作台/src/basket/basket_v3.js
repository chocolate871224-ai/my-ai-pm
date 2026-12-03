/* ===== v3: delete order, custom sources, priced receipt + image, brand logos, hover info ===== */
var odelArm=null, srcEdit=null, srcDelArm=null, showBrands=false, BRANDS={}, BLOGO={};
/* --- brand logos --- */
function igHandle(v){return (v||'').trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i,'').replace(/^@/,'').replace(/[\/?#].*$/,'')}
function brandLogoSrc(b){var x=BRANDS[b];if(!x)return '';if(x.logo)return x.logo;if(igHandle(x.ig))return 'https://unavatar.io/instagram/'+encodeURIComponent(igHandle(x.ig))+'?fallback=false';if(x.url){try{var u=new URL(/^https?:/.test(x.url)?x.url:'https://'+x.url);return 'https://www.google.com/s2/favicons?sz=128&domain_url='+encodeURIComponent(u.origin)}catch(_){}}return ''}
function brandImg(b){var s=brandLogoSrc(b);if(!s)return null;if(!BLOGO[b]||BLOGO[b].src!==s){var im=new Image();im.src=s;BLOGO[b]=im}return BLOGO[b]}
var _chip=brandChip;brandChip=function(b,sm){var s=brandLogoSrc(b);if(!s)return _chip(b,sm);return '<span class="bchip'+(sm?' sm':'')+'" style="--h:'+brandHue(b)+'"><img class="bav bimg" src="'+esc(s)+'" alt="" onerror="this.style.display=\'none\';this.nextSibling.style.display=\'\'"><span class="bav" style="display:none">'+esc(Array.from(b)[0])+'</span>'+esc(b)+'</span>'};
var BRAND_SEED={'林氏':{ig:'lin.s_bakery'}};
function allBrands(){var m={};items.forEach(function(it){if(it.brand)m[it.brand]=(m[it.brand]||0)+1});eaten.forEach(function(e){if(e.b&&!(e.b in m))m[e.b]=0});Object.keys(BRANDS).forEach(function(b){if(!(b in m))m[b]=0});return Object.keys(m).sort(function(a,b){return m[b]-m[a]})}
function brandsHTML(){
  var h='<div class="drawer-scrim" data-act="brands"></div><aside class="drawer" aria-label="品牌設定"><div class="panel"><div class="drawer-h"><h2><span class="e" aria-hidden="true">🏷️</span> 品牌 logo</h2><button type="button" class="icon-x" data-act="brands" aria-label="關閉">✕</button></div>'+
    '<p class="note">填 IG 帳號會自動抓頭貼；抓不到時點「IG ↗」打開她的頁面，長按頭貼存下來再按「上傳」。都沒有就用彩色字母。</p><div class="brl">';
  allBrands().forEach(function(b){var x=BRANDS[b]||{},s=brandLogoSrc(b);
    h+='<div class="brr"><span class="br-av" style="--h:'+brandHue(b)+'">'+(s?'<img src="'+esc(s)+'" alt="" onerror="this.replaceWith(document.createTextNode(\''+esc(Array.from(b)[0])+'\'))">':esc(Array.from(b)[0]))+'</span><div class="br-m"><b>'+esc(b)+'</b>'+
      '<div class="br-in"><span class="at">@</span><input data-brig="'+esc(b)+'" value="'+esc(igHandle(x.ig))+'" placeholder="IG 帳號" autocapitalize="off" aria-label="'+esc(b)+' IG 帳號">'+(igHandle(x.ig)?'<a class="br-go" href="https://www.instagram.com/'+esc(igHandle(x.ig))+'/" target="_blank" rel="noopener">IG ↗</a>':'')+'</div>'+
      '<input data-brurl="'+esc(b)+'" value="'+esc(x.url||'')+'" placeholder="官網網址（選填）" inputmode="url" aria-label="'+esc(b)+' 官網網址"></div>'+
      '<label class="mini br-up">上傳<input type="file" accept="image/*" data-brfile="'+esc(b)+'" hidden></label>'+(s?'<button type="button" class="mini" data-brclr="'+esc(b)+'" aria-label="清除 '+esc(b)+' 的 logo">清除</button>':'')+'</div>'});
  return h+'</div></div></aside>'}
/* --- custom sources: rename / delete --- */
var BUILTIN_SRC={shop:1,resale:1,group:1};
srcButtons=function(attr,cur){return Object.keys(SOURCE).filter(function(k){return k}).map(function(k){
  var btn='<button type="button" '+attr+'="'+k+'" aria-pressed="'+(cur===k)+'"><span class="e" aria-hidden="true">'+SOURCE[k].emoji+'</span> '+esc(SOURCE[k].label)+'</button>';
  if(BUILTIN_SRC[k])return btn;
  if(srcEdit===k){var n=Object.keys(ORDERS).filter(function(o){return ORDERS[o].source===k}).length;
    return '<span class="src-ed"><input data-srcname="'+k+'" value="'+esc(SOURCE[k].label)+'" aria-label="來源名稱"><button type="button" class="mini'+(srcDelArm===k?' danger':'')+'" data-srcdel="'+k+'">'+(srcDelArm===k?(n?'確定刪？'+n+' 筆會變未填':'確定刪除'):'🗑 刪除')+'</button><button type="button" class="mini" data-srcok>完成</button></span>'}
  return '<span class="src-c">'+btn+'<button type="button" class="src-pen" data-srcedit="'+k+'" aria-label="修改或刪除「'+esc(SOURCE[k].label)+'」">✎</button></span>'}).join('')};
/* --- priced receipt that also becomes an image --- */
fsum=function(){var q=0,p=0,miss=0;form.rows.forEach(function(r){if(!r.name)return;q+=+r.qty||0;if(r.price!==''&&r.price!=null)p+=(+r.price||0)*(+r.qty||0);else miss++});var fee=+form.fee||0;
  return '<span>共 '+fmt(q)+' 顆</span><span class="fs-r">'+(fee?'<small>小計 '+money(p)+' ＋ 運費 '+money(fee)+'</small>':'')+'<b>'+(p||fee?money(p+fee):'NT$ —')+'</b>'+(miss&&p?'<small class="miss">'+miss+' 項沒填單價</small>':'')+'</span>'};
function rcptLines(rows,o){var L=[],sub=0,miss=0,q=0;rows.forEach(function(r){var pr=+r.price||0,amt=pr*(+r.qty||0);q+=+r.qty||0;if(pr)sub+=amt;else miss++;L.push({t:'item',a:(r.brand?r.brand+' ':'')+r.name,b:''});L.push({t:'sub',a:'  x'+fmt(+r.qty)+(pr?' @'+pr:''),b:pr?Math.round(amt).toLocaleString():'—'})});
  var fee=o&&+o.fee||0;return {L:L,sub:sub,fee:fee,tot:sub+fee,miss:miss,q:Math.round(q*10)/10}}
function rcptPNG(head,R,foot){var W=420,lh=26,n=head.length+R.L.length+foot.length+10,c=document.createElement('canvas'),s=2;c.width=W*s;c.height=(n*lh+100)*s;var x=c.getContext('2d');x.scale(s,s);
  x.fillStyle='#fff';x.fillRect(0,0,W,c.height/s);x.fillStyle='#111';var y=50,mono='15px ui-monospace,"SF Mono",Menlo,Consolas,monospace';
  x.textAlign='center';x.font='800 28px -apple-system,"PingFang TC","Noto Sans TC",sans-serif';x.fillText("Wen's Bagel",W/2,y);y+=lh+4;x.font=mono;head.forEach(function(t){x.fillText(t,W/2,y);y+=lh});
  var hr=function(){x.save();x.setLineDash([4,4]);x.strokeStyle='#8b847a';x.beginPath();x.moveTo(24,y-lh/2+4);x.lineTo(W-24,y-lh/2+4);x.stroke();x.restore();y+=lh*.6};
  var ln=function(a,b,bold){x.font=(bold?'700 ':'')+mono;x.textAlign='left';x.fillText(a,24,y);x.textAlign='right';x.fillText(b,W-24,y);y+=lh};
  hr();R.L.forEach(function(l){ln(l.a,l.b)});hr();ln('BAGELS',String(R.q));if(R.sub||R.fee){ln('小計',R.sub?'NT$'+R.sub.toLocaleString():'—');if(R.fee)ln('運費','NT$'+R.fee.toLocaleString());hr();ln('總計','NT$'+R.tot.toLocaleString(),1)}
  hr();x.textAlign='center';x.font=mono;foot.forEach(function(t){x.fillText(t,W/2,y);y+=lh});
  var out=document.createElement('canvas');out.width=c.width;out.height=Math.ceil((y+20)*s);out.getContext('2d').drawImage(c,0,0);return out}
printReceipt=function(rows,o,status,opt){
  opt=opt||{};
  var R=rcptLines(rows,o),f=(o&&rows.length)?fitOf(o):null,st=status==='shipping'?'shipping':status==='fridge'?'fridge':'making';
  var src=o?(o.source?srcLabel(o.source):''):srcLabel(pasteSrc.source),seller=o?o.seller:pasteSrc.seller;
  var d=new Date(),tm=d.getFullYear()+'/'+(d.getMonth()+1)+'/'+d.getDate()+' · '+pad(d.getHours())+':'+pad(d.getMinutes());
  var m=o&&/^o(\d+)$/.exec(o.id||''),no=('000'+(m?m[1]:Object.keys(ORDERS).length)).slice(-4);
  var whoT=[src,seller].filter(Boolean).join(' · '),who=esc(whoT);
  var ln=function(a,b,cls){return '<div class="ln'+(cls?' '+cls:'')+'"><span>'+a+'</span><span>'+b+'</span></div>'};
  var body=rows.length?
    R.L.map(function(l){return l.t==='item'?'<div class="ln it"><span>'+esc(l.a)+'</span></div>':ln(esc(l.a),esc(l.b),'sub')}).join('')+
      '<hr>'+ln('BAGELS',R.q,'tot')+(R.sub||R.fee?ln('小計',R.sub?money(R.sub):'—')+(R.fee?ln('運費',money(R.fee)):'')+'<hr>'+ln('總計',money(R.tot),'grand')+(R.miss?'<div class="c miss">'+R.miss+' 項沒填單價，沒算進去</div>':''):'')+
      (f?'<hr>'+ln('放'+homeOf(o),f.k==='ok'?'放得下':f.k==='rush'?'要加速':'放不下'):''):
    ln('訂單',esc(o?o.id:''))+ln('階段',stage(st).label)+'<hr><div class="c">還沒有品項<br>把卡片拖進來就會加入</div>';
  var fname=isoD(TODAY)+'_'+(seller||(rows[0]&&rows[0].brand)||src||'進貨單').replace(/[\\/:*?"<>| ]+/g,'')+(o&&o.id?'_'+o.id:'')+'.png';
  fxOpen('<div class="fx-scrim"></div><div class="printer"><div class="printer-slot"></div><div class="paper-clip"><div class="paper"><div class="rbrand">Wen\'s Bagel</div><div class="c">bagel shop · No. '+no+'</div><div class="c">'+tm+'</div>'+(who?'<div class="c">'+who+'</div>':'')+'<hr>'+
    body+'<hr><div class="bye">好好吃，下次再來 =^.^=</div><div class="c">wens.desk</div></div></div>'+
    (rows.length?'<div class="rc-save" role="status"><span class="rc-st">☁️ 正在存圖片…</span><button type="button" class="mini" data-fx="phone">📲 存到手機</button></div>':'')+
    '<button type="button" class="btn primary" data-fx="filed">收進'+stage(st).label+'</button></div>');
  if(rows.length){var cv=rcptPNG(['bagel shop · No. '+no,tm].concat(whoT?[whoT]:[]),R,['好好吃，下次再來 =^.^=','wens.desk']);
    /* mockup: the live page sends this PNG to the Drive folder through Apps Script */
    setTimeout(function(){var s=fx&&fx.querySelector('.rc-st');if(s)s.innerHTML='☁️ 已存到雲端硬碟「Wen\'s 工作台 · 進貨單」<small>'+esc(fname)+'（示意）</small>'},1900);
    fx.querySelector('[data-fx="phone"]').addEventListener('click',function(){cv.toBlob(function(bl){var file=new File([bl],fname,{type:'image/png'});
      if(navigator.canShare&&navigator.canShare({files:[file]})){navigator.share({files:[file],title:fname}).catch(function(){})}
      else{var ov=document.createElement('div');ov.className='rc-ov';ov.innerHTML='<div class="rc-ov-b"><img src="'+cv.toDataURL('image/png')+'" alt="進貨單圖片"><p>長按（手機）或按右鍵（電腦）把圖片存起來</p><button type="button" class="btn">關閉</button></div>';ov.addEventListener('click',function(ev){if(ev.target===ov||ev.target.closest('button'))ov.remove()});document.body.appendChild(ov)}},'image/png')})}
  fx.querySelector('[data-fx="filed"]').addEventListener('click',function(){
    var p=fx.querySelector('.printer'),col=document.querySelector('.st-'+st);
    if(col&&getComputedStyle(col).display!=='none'){var a=p.getBoundingClientRect(),b=col.getBoundingClientRect();p.style.transform='translate('+(b.left+b.width/2-(a.left+a.width/2))+'px,'+(b.top-a.top)+'px) scale(.2)';p.style.opacity='0'}
    setTimeout(function(){fxClose();mTab=st;render();pulse('ico-'+st);toast(opt.msg||'進貨單收好了',true);if(opt.after)opt.after()},520);
  });
};
/* --- hover info on bagels in the freezer (and a little wiggle) --- */
var tipEl=null,tipBody=null;
function bkTipHTML(it){var c=cat(it.cat),o=it.order&&ORDERS[it.order],days=it.added?Math.round((TODAY-parseD(it.added))/864e5):null;
  var last=eaten.filter(function(e){return e.n===it.name&&e.b===it.brand&&(e.r||e.note)})[0];
  var rows=[['剩下',fmt(it.qty)+' '+c.unit],['種類',c.label],['放在',(it.home||'—')+(days!=null?' · '+(days?'第 '+days+' 天':'今天放的'):'')]];
  if(o)rows.push(['來源',(srcLabel(o.source)||'—')+(o.seller?' · '+o.seller:'')]);
  if(+it.price)rows.push(['單價',money(+it.price)]);
  return '<div class="tp-h"><img src="'+catImg(it.cat)+'" alt=""><div><b>'+esc(it.name)+'</b>'+brandChip(it.brand,1)+'</div></div>'+
    rows.map(function(r){return '<div class="tp-r"><span>'+r[0]+'</span><span>'+esc(r[1])+'</span></div>'}).join('')+
    (bkOld(it)?'<div class="tp-warn">放超過 3 週了，早點吃 🫨</div>':'')+
    (last?'<div class="tp-n">上次吃：'+(last.r?'★'+fmt(+last.r)+' ':'')+(last.note?'「'+esc(last.note)+'」':'')+'</div>':'')}
function tipHide(){if(tipEl){tipEl.remove();tipEl=null}tipBody=null}
document.addEventListener('pointermove',function(e){
  if(e.pointerType!=='mouse'||bp||bd||od||!BK.cv||e.target!==BK.cv){if(tipEl||tipBody)tipHide();return}
  var hit=Matter.Query.point(bkBodies(),bkPt(e))[0],it=hit&&byId(hit.iid);BK.cv.style.cursor=it?'grab':'default';if(!it){tipHide();return}
  var pp=bkPt(e);BK.mx=pp.x;BK.my=pp.y;if(hit!==tipBody){tipHide();tipBody=hit;hit.av=(hit.av||0)+.06;tipEl=document.createElement('div');tipEl.className='bk-tip';tipEl.innerHTML=bkTipHTML(it);document.body.appendChild(tipEl)}
  var w=tipEl.offsetWidth,h=tipEl.offsetHeight,x=e.clientX+16,y=e.clientY+16;if(x+w>innerWidth-8)x=e.clientX-w-16;if(y+h>innerHeight-8)y=e.clientY-h-16;tipEl.style.transform='translate('+x+'px,'+y+'px)'});
document.addEventListener('pointerdown',tipHide,true);
document.addEventListener('mouseout',function(e){if(e.target===BK.cv)tipHide()});
/* --- clicks / inputs for v3 --- */
document.addEventListener('click',function(e){var t;
  if(t=e.target.closest('[data-act="brands"]')){e.stopPropagation();showBrands=!showBrands;render();return}
  if(t=e.target.closest('[data-brclr]')){var b=t.dataset.brclr;snap('清除 logo '+b);delete BRANDS[b];render();return}
  if(t=e.target.closest('[data-srcedit]')){e.preventDefault();e.stopPropagation();srcEdit=t.dataset.srcedit;srcDelArm=null;render();var i=document.querySelector('[data-srcname]');if(i){i.focus();i.select()}return}
  if(e.target.closest('[data-srcok]')){e.stopPropagation();srcEdit=null;srcDelArm=null;render();return}
  if(t=e.target.closest('[data-srcdel]')){e.stopPropagation();var k=t.dataset.srcdel;if(srcDelArm!==k){srcDelArm=k;render();return}
    snap('刪除來源 '+SOURCE[k].label);var nm=SOURCE[k].label;Object.keys(ORDERS).forEach(function(o){if(ORDERS[o].source===k)ORDERS[o].source=''});if(form.source===k)form.source='shop';if(pasteSrc.source===k)pasteSrc.source='shop';
    delete SOURCE[k];srcEdit=null;srcDelArm=null;render();toast('🗑 刪掉來源「'+nm+'」',true);return}
  if(t=e.target.closest('[data-odel]')){e.stopPropagation();var id=t.dataset.odel,its=items.filter(function(x){return x.order===id&&(x.status==='making'||x.status==='shipping')});
    if(its.length&&odelArm!==id){odelArm=id;render();return}
    snap('刪掉訂單 '+id);items=items.filter(function(x){return its.indexOf(x)<0});delete ORDERS[id];oedit=null;odelArm=null;oSel={};render();toast('🗑 刪掉這筆訂單'+(its.length?'（連同 '+its.length+' 項）':''),true);return}
},true);
document.addEventListener('input',function(e){var t=e.target;if(t.dataset&&t.dataset.f2==='fee'){form.fee=t.value;var s=document.getElementById('fsum');if(s)s.innerHTML=fsum()}});
document.addEventListener('change',function(e){var t=e.target;
  if(t.dataset&&t.dataset.srcname){var v=t.value.trim();if(v&&SOURCE[t.dataset.srcname]){snap('改來源名稱');SOURCE[t.dataset.srcname].label=v}return}
  if(t.dataset&&t.dataset.brig!=null){var bg=t.dataset.brig;snap('品牌 IG '+bg);BRANDS[bg]=Object.assign({},BRANDS[bg],{ig:igHandle(t.value)});render();return}
  if(t.dataset&&t.dataset.brurl!=null){var b=t.dataset.brurl;snap('品牌網址 '+b);BRANDS[b]=Object.assign({},BRANDS[b],{url:t.value.trim()});render();return}
  if(t.dataset&&t.dataset.brfile!=null&&t.files&&t.files[0]){var b2=t.dataset.brfile,fr=new FileReader();fr.onload=function(){var im=new Image();im.onload=function(){var S=128,c=document.createElement('canvas');c.width=S;c.height=S;var x=c.getContext('2d'),m=Math.min(im.width,im.height);x.drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,S,S);snap('品牌 logo '+b2);BRANDS[b2]=Object.assign({},BRANDS[b2],{logo:c.toDataURL('image/png')});render();toast('🏷️ '+b2+' 的 logo 換好了',true)};im.src=fr.result};fr.readAsDataURL(t.files[0])}
});
document.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.srcname){e.preventDefault();e.target.blur();srcEdit=null;render()}});
var _exp=exportState;exportState=function(){var s=_exp();s.brands=BRANDS;return s};
var _imp2=importState;importState=function(s){_imp2(s);BRANDS=(s&&s.brands)||{};Object.keys(BRAND_SEED).forEach(function(b){if(!BRANDS[b])BRANDS[b]=Object.assign({},BRAND_SEED[b])})};

/* --- notebook cards open the review sheet; the sheet's thumbnail is the photo --- */
nbCard=function(x){var e=x.e,i=x.i,c=cat(eCat(e));
  var tile=function(k,v,u){return '<div class="nb-tile"><span class="k">'+k+'</span><b>'+v+'</b>'+(u?'<span class="u">'+u+'</span>':'')+'</div>'};
  return '<article class="nb-card" data-review="'+i+'" tabindex="0" role="button" aria-label="'+esc(e.n)+'，打開評分">'+
    '<div class="nb-in"><div class="nb-tags">'+(nbGroup==='cat'?'':'<span class="nb-cat">'+esc(c.label)+'</span>')+(nbGroup==='brand'?'':brandChip(e.b,1))+(e.photo?'<span class="nb-hasph" title="有照片">📷</span>':'')+'</div>'+
    '<h3 class="nb-n">'+esc(e.n)+'</h3>'+
    '<div class="nb-rv"><div class="nb-rvh">'+nbStars(e.r)+'<span class="nb-meta">'+(/^\d/.test(e.d||'')?e.d+' · ':'')+'吃了 '+(e.per===.5?'半':fmt(e.per||1))+' '+c.unit+'</span></div>'+(e.note?'<p>'+esc(e.note)+'</p>':'<p class="empty">還沒寫筆記，點一下開始寫</p>')+'</div></div></article>'};
var _rs=reviewSheet;reviewSheet=function(i){_rs(i);var e=eaten[i];if(!e||!fx)return;var ico=fx.querySelector('.rv-ico');if(!ico)return;
  var paint=function(){ico.classList.toggle('has',!!e.photo);ico.innerHTML=(e.photo?'<img src="'+e.photo+'" alt="'+esc(e.n)+'的照片">':ico.dataset.orig)+'<span class="rv-cam">'+(e.photo?'換照片':'📷 加照片')+'</span><input type="file" accept="image/*" hidden>'};
  ico.dataset.orig=ico.innerHTML;var lab=document.createElement('label');lab.className=ico.className;lab.style.cssText=ico.getAttribute('style')||'';lab.dataset.orig=ico.innerHTML;ico.replaceWith(lab);ico=lab;paint();
  ico.addEventListener('change',function(ev){var f=ev.target.files&&ev.target.files[0];if(!f)return;var fr=new FileReader();fr.onload=function(){var im=new Image();im.onload=function(){var k=Math.min(1,900/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);snap('照片 '+e.n);e.photo=c.toDataURL('image/jpeg',.82);paint();render()};im.src=fr.result};fr.readAsDataURL(f)})};
document.addEventListener('keydown',function(e){var c=e.target.closest&&e.target.closest('.nb-card[data-review]');if(c&&(e.key==='Enter'||e.key===' ')){e.preventDefault();reviewSheet(+c.dataset.review)}});
