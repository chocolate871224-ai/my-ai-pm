/* ===== basket v1 (mockup): freezer basket, order cards, review notebook ===== */
var fView='basket', oexp={}, nbGroup='cat', justDragged=false, bTab='board', oedit=null, oSel={}, nbOpen={};
function bTabsHTML(){return '<div class="btabs" role="tablist" aria-label="麵包貝果分頁">'+[['board','🥯','庫存'],['nb','📝','心得']].map(function(t){return '<button type="button" role="tab" data-btab="'+t[0]+'" aria-selected="'+(bTab===t[0])+'"><span class="e" aria-hidden="true">'+t[1]+'</span>'+t[2]+'</button>'}).join('')+'</div>'}
var ICE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7"/><path d="M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5M3.6 10.4L6.8 9 5.9 5.6M20.4 13.6L17.2 15l.9 3.4M3.6 13.6L6.8 15l-.9 3.4M20.4 10.4L17.2 9l.9-3.4"/></svg>';
var SRCS={shop:'店家',resale:'收購',group:'團購'};
/* each source has its own colour: shop purple, resale teal, group-buy orange, custom ones get a stable hue */
var SRC_COL={shop:'#7A3FC4',resale:'#16968a',group:'#e0761a'};
function srcColor(k){if(!k)return 'var(--line)';if(SRC_COL[k])return SRC_COL[k];var l=(SOURCE[k]&&SOURCE[k].label)||k,h=0;for(var i=0;i<l.length;i++)h=(h*31+l.charCodeAt(i))%360;return 'hsl('+h+' 55% 45%)'}
/* freezer icons follow the amount left (11/27): one icon per 顆 (sourdough: 8 片 = 1 顆); what is left of the last one
   is drawn smaller — ¼ ½ ¾ (sourdough in steps of 2 片, never less than ¼ so it never disappears) */
function unitKind(it){return it.cat==='other'?'other':'whole'}
function perUnit(it){return !isLoaf(it)&&(it.cat==='slice'||cat(it.cat).unit==='片')?LOAF:1}
function unitsOf(it){var k=unitKind(it),pu=perUnit(it),q=+it.qty||0,w=Math.floor(q/pu+1e-9),r=q-w*pu,u=[];
  for(var j=0;j<w;j++)u.push(k);
  if(r>1e-6){var f=pu===LOAF?Math.floor(r/2+1e-9)/4:Math.round(r*4)/4;if(f<=0)f=.25;u.push(f>=1?k:k+':'+f)}
  return u}
function uq(it,kind){var pu=perUnit(it);if(String(kind).indexOf(':')<0)return pu;var q=+it.qty||0;return Math.round((q-Math.floor(q/pu+1e-9)*pu)*100)/100}
var FRAC_TXT={'0.25':'¼','0.5':'½','0.75':'¾'};
/* a category's picture: the drawn one for 空貝／夾餡／酸種 while their icon is unchanged; otherwise the icon you picked
   in 管理分類 (e.g. 其他 🥐), drawn as a picture so the freezer and lists use it too (12/1: 其他 used to show a bagel) */
var CAT_DEF={plain:'🥯',filled:'🧀',slice:'🍞'},EMO_IMG={};
function emojiImg(e){if(EMO_IMG[e])return EMO_IMG[e];try{var c=document.createElement('canvas');c.width=c.height=112;var x=c.getContext('2d');
  x.font='92px "Apple Color Emoji","Noto Color Emoji","Segoe UI Emoji",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(e,56,62);EMO_IMG[e]=c.toDataURL('image/png')}catch(_){EMO_IMG[e]=CATIMG.plain}return EMO_IMG[e]}
function catImg(id){var c=null;for(var i=0;i<CATS.length;i++)if(CATS[i].id===id)c=CATS[i];
  if(CATIMG[id]&&(!c||!c.emoji||c.emoji===CAT_DEF[id]))return CATIMG[id];return emojiImg((c&&c.emoji)||'🥯')}
var BK={eng:null,cv:null,ctx:null,W:0,H:0,R:0,walls:[],home:null,img:{},col:{},colAt:0};
function bkInit(){if(BK.eng||!window.Matter)return;var M=Matter;BK.eng=M.Engine.create();BK.eng.gravity.y=1.1;M.Runner.run(M.Runner.create(),BK.eng);
  Object.keys(CATIMG).forEach(function(k){var im=new Image();im.src=CATIMG[k];BK.img[k]=im});requestAnimationFrame(bkFrame)}
function bkImg(id){var src=catImg(id);if(!BK.img[src]){var im=new Image();im.src=src;BK.img[src]=im}return BK.img[src]}
function bkBodies(){return BK.eng?Matter.Composite.allBodies(BK.eng.world).filter(function(b){return b.iid}):[]}
function bkSize(){var cv=BK.cv;if(!cv)return;var w=cv.parentElement.clientWidth;if(!w)return;var dpr=window.devicePixelRatio||1;
  if(!BK.R)BK.R=Math.max(20,Math.min(30,w/10));
  /* just tall enough for 12 bagels plus a little headroom above the full line */
  var h=Math.round(Math.max(150,Math.min(260,(CAP/(w/(2*BK.R)))*2*BK.R*.9+BK.R*1.4+20)));
  cv.width=w*dpr;cv.height=h*dpr;cv.style.height=h+'px';BK.ctx=cv.getContext('2d');BK.ctx.setTransform(dpr,0,0,dpr,0,0);
  if(w!==BK.W||h!==BK.H){var M=Matter,t=80;BK.walls.forEach(function(b){M.Composite.remove(BK.eng.world,b)});
    BK.walls=[M.Bodies.rectangle(w/2,h+t/2,w*3,t,{isStatic:true}),M.Bodies.rectangle(-t/2,h/2-600,t,h+1400,{isStatic:true}),M.Bodies.rectangle(w+t/2,h/2-600,t,h+1400,{isStatic:true})];
    M.Composite.add(BK.eng.world,BK.walls);BK.W=w;BK.H=h;
    bkBodies().forEach(function(b){if(b.position.x>w-BK.R)M.Body.setPosition(b,{x:w-BK.R,y:b.position.y-BK.R})})}}
function bkMake(it,kind,x,y){var M=Matter,R=BK.R,o={restitution:.3,friction:.4,frictionAir:.012,density:.002},b;
  var kp=String(kind).split(':'),fr=+kp[1]||1;b=M.Bodies.circle(x,y,(kp[0]==='other'?R*.82:R)*(fr<1?.55+.45*fr:1),o);b.frac=fr;
  M.Body.setInertia(b,Infinity);b.iid=it.id;b.kind=kind;return b}
function bkSpawn(it,kind,delay){setTimeout(function(){if(!BK.eng)return;var b=bkMake(it,kind,BK.R+Math.random()*Math.max(1,BK.W-2*BK.R),-BK.R*2-Math.random()*60);Matter.Composite.add(BK.eng.world,b)},delay||0)}
function bkSync(){
  if(!BK.eng||!BK.W)return;var M=Matter;
  if(BK.home!==here){bkBodies().forEach(function(b){M.Composite.remove(BK.eng.world,b)});BK.home=here}
  var want={},have={},n=0;
  items.forEach(function(it){if(it.status==='fridge'&&it.home===here)unitsOf(it).forEach(function(k){var key=it.id+'|'+k;want[key]=(want[key]||0)+1})});
  bkBodies().forEach(function(b){var key=b.iid+'|'+b.kind;(have[key]=have[key]||[]).push(b)});
  Object.keys(have).forEach(function(key){var extra=have[key].length-(want[key]||0);for(var i=0;i<extra;i++)M.Composite.remove(BK.eng.world,have[key][have[key].length-1-i])});
  Object.keys(want).forEach(function(key){var miss=want[key]-((have[key]||[]).length);var p=key.split('|'),it=byId(p[0]);for(var i=0;i<miss;i++)bkSpawn(it,p[1],n++*70)});
}
function bkAttach(){bkInit();var cv=document.getElementById('bkCv');BK.cv=cv;if(!cv||!BK.eng)return;bkSize();bkSync()}
function bkDot(c,x,y,r,fill,txt,ink){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=fill;c.fill();c.lineWidth=1.5;c.strokeStyle=BK.col.sheet;c.stroke();
  c.fillStyle=ink||'#fff';c.font='700 '+Math.round(r*1.15)+'px -apple-system,"PingFang TC","Noto Sans TC",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,x,y+.5)}
function bkOld(it){return it&&it.added&&(TODAY-parseD(it.added))/864e5>=21}
function bkDraw(c,b,dx,dy,now){
  var it=byId(b.iid);if(!it)return;var x=b.position.x+dx,y=b.position.y+dy,R=BK.R,im=bkImg(it.cat),w=b.circleRadius*2.25;
  if(b.glow&&b.glow>now){c.beginPath();c.arc(x,y,w*.5+2,0,7);c.fillStyle=BK.col.em2;c.globalAlpha=.55;c.fill();c.globalAlpha=1}
  c.save();c.shadowColor='rgba(60,30,0,.22)';c.shadowBlur=6;c.shadowOffsetY=3;if(im&&im.complete&&im.naturalWidth)c.drawImage(im,x-w/2,y-w/2,w,w);c.restore();
  var br=Math.max(8,R*.27),bi=brandImg(it.brand);if(bi&&bi.complete&&bi.naturalWidth){var cx=x+w*.32,cy=y+w*.3;c.save();c.beginPath();c.arc(cx,cy,br,0,7);c.fillStyle='#fff';c.fill();c.clip();c.drawImage(bi,cx-br,cy-br,br*2,br*2);c.restore();c.beginPath();c.arc(cx,cy,br,0,7);c.lineWidth=1.5;c.strokeStyle=BK.col.sheet;c.stroke()}else if(it.brand)bkDot(c,x+w*.32,y+w*.3,br,'hsl('+brandHue(it.brand)+' 55% 50%)',Array.from(it.brand)[0]);
  if(b.frac<1)bkDot(c,x-w*.32,y-w*.3,br*.9,BK.col.em,FRAC_TXT[String(b.frac)]||'½',BK.col.sheet);
  if(bkOld(it))bkDot(c,x+w*.32,y-w*.3,br*.8,BK.col.warn,'!');
}
function bkFrame(now){
  if(now-BK.colAt>400){var cs=getComputedStyle(document.documentElement);BK.col={em:cs.getPropertyValue('--em').trim(),em2:cs.getPropertyValue('--em2').trim(),sheet:cs.getPropertyValue('--sheet').trim(),warn:cs.getPropertyValue('--tag-warn').trim()||'#e3a061',muted:cs.getPropertyValue('--muted').trim(),line:cs.getPropertyValue('--line').trim(),bad:'#d64545'};BK.colAt=now}
  var cv=BK.cv;if(cv&&cv.isConnected&&BK.ctx&&BK.W){var c=BK.ctx,W=BK.W,H=BK.H,R=BK.R;c.clearRect(0,0,W,H);
    var used=spaceSum(items.filter(function(i){return i.status==='fridge'&&i.home===here})),over=used>CAP,ly=Math.max(30,H-(CAP/(W/(2*R)))*2*R*.9);
    c.setLineDash([7,7]);c.beginPath();c.moveTo(8,ly);c.lineTo(W-8,ly);c.strokeStyle=over?BK.col.bad:BK.col.line;c.lineWidth=2;c.stroke();c.setLineDash([]);
    c.fillStyle=over?BK.col.bad:BK.col.muted;c.font='600 11px -apple-system,"PingFang TC",sans-serif';c.textAlign='right';c.textBaseline='bottom';c.fillText(CAP+' 顆滿',W-10,ly-3);
    /* idle float + springy hover (scale up, lean toward the cursor); hovered one drawn on top */
    var hov=(typeof tipBody!=='undefined')?tipBody:null,all=bkBodies(),list=hov&&all.indexOf(hov)>=0?all.filter(function(b){return b!==hov}).concat([hov]):all;
    list.forEach(function(b){var it=byId(b.iid),dx=(!reduceMotion&&bkOld(it))?Math.sin(now/45+b.id)*1.3:0,dy=0;
      if(!reduceMotion){dy+=Math.sin(now/950+b.id*1.9)*2.2;dx+=Math.cos(now/1300+b.id*1.3)*1.2}
      var on=b===hov,ts=on?1.16:1,ta=on?Math.max(-.28,Math.min(.28,((BK.mx||b.position.x)-b.position.x)/R*.14)):0;
      if(b.as==null){b.as=1;b.av=0;b.aa=0;b.ar=0}
      if(reduceMotion){b.as=ts;b.aa=0}else{b.av+=(ts-b.as)*.16;b.av*=.74;b.as+=b.av;b.ar+=(ta-b.aa)*.14;b.ar*=.72;b.aa+=b.ar}
      dy-=(b.as-1)*R*.9;var px=b.position.x+dx,py=b.position.y+dy;
      c.save();c.translate(px,py);c.rotate(b.aa);c.scale(b.as,b.as);c.translate(-px,-py);bkDraw(c,b,dx,dy,now);c.restore()})}
  requestAnimationFrame(bkFrame);
}
/* --- dragging bagels out of the basket --- */
var bp=null,bd=null;
function bkPt(e){var r=BK.cv.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}}
document.addEventListener('pointerdown',function(e){
  if(!BK.cv||e.target!==BK.cv)return;var hit=Matter.Query.point(bkBodies(),bkPt(e))[0];if(!hit)return;
  /* 12/12 phone: tap → sheet; hold 0.25s then drag → drag out to 吃掉／送人／換家; hold 0.65s without moving → grab the whole brand */
  if(e.pointerType==='touch'){var tb={b:hit,x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,touch:1};bp=tb;
    tb.arm=setTimeout(function(){if(bp===tb&&!bd){tb.armed=1;BK.cv.classList.add('bk-armed');try{navigator.vibrate&&navigator.vibrate(8)}catch(_){}}},250);
    tb.grp=setTimeout(function(){if(bp===tb&&!bd&&tb.armed){var it=byId(hit.iid),grp=bkBodies().filter(function(b){var x=byId(b.iid);return x&&x.brand===it.brand});bkStart(grp,tb.lx,tb.ly)}},650);return}
  e.preventDefault();
  bp={b:hit,x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY};
  bp.timer=setTimeout(function(){if(bp&&!bd){var it=byId(hit.iid),grp=bkBodies().filter(function(b){var x=byId(b.iid);return x&&x.brand===it.brand});bkStart(grp,bp.lx,bp.ly)}},480);
});
document.addEventListener('pointermove',function(e){
  if(bd){bkMoveGhost(e.clientX,e.clientY);return}
  if(bp&&bp.touch){bp.lx=e.clientX;bp.ly=e.clientY;var mv=Math.hypot(e.clientX-bp.x,e.clientY-bp.y);
    if(!bp.armed){if(mv>10)bkTouchOff()}else if(mv>6){clearTimeout(bp.grp);bkStart([bp.b],e.clientX,e.clientY)}return}
  if(bp){bp.lx=e.clientX;bp.ly=e.clientY;if(Math.hypot(e.clientX-bp.x,e.clientY-bp.y)>6){clearTimeout(bp.timer);bkStart([bp.b],e.clientX,e.clientY)}}
});
function bkTouchOff(){if(bp&&bp.touch){clearTimeout(bp.arm);clearTimeout(bp.grp)}if(BK.cv)BK.cv.classList.remove('bk-armed');bp=null}
/* once the finger is holding a bagel the page must not scroll */
document.addEventListener('touchmove',function(e){if(bd||(bp&&bp.touch&&bp.armed))e.preventDefault()},{passive:false});
document.addEventListener('pointerup',function(e){if(bp&&bp.touch&&!bd){var tb=bp.b;bkTouchOff();bkSheet(tb);return}if(bp&&bp.touch){bkTouchOff();bkEnd(e.clientX,e.clientY);return}if(bp)clearTimeout(bp.timer);if(bd)bkEnd(e.clientX,e.clientY);else if(bp){editId=bp.b.iid;delArm=false;render()}bp=null});
document.addEventListener('pointercancel',function(){if(bp&&bp.touch&&bd)return;if(bp)clearTimeout(bp.timer);if(bp&&bp.touch){bkTouchOff();return}if(bd){bkPutBack(bd.bs);bkClean()}bp=null});
function bkStart(bs,x,y){
  bs.forEach(function(b){Matter.Composite.remove(BK.eng.world,b)});
  bd={bs:bs,vx:0,vy:0,lx:x,ly:y,lt:performance.now()};
  var b=bs[0],s=Math.ceil(BK.R*2.5),g=document.createElement('div');g.className='bk-ghost';
  var gc=document.createElement('canvas'),dpr=window.devicePixelRatio||1;gc.width=s*dpr;gc.height=s*dpr;gc.style.width=s+'px';gc.style.height=s+'px';
  var c=gc.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);bkDraw(c,b,s/2-b.position.x,s/2-b.position.y,0);g.appendChild(gc);g.dataset.s=s;
  if(bs.length>1){var n=document.createElement('span');n.className='cnt';n.textContent='×'+bs.length;g.appendChild(n)}
  document.body.appendChild(g);bd.g=g;
  var other=HOMES[1-HOMES.indexOf(here)],dock=document.createElement('div');dock.className='bk-dock';
  dock.innerHTML='<div class="bk-t eat" data-bkt="eat"><span class="e">😋</span>吃掉</div><div class="bk-t" data-bkt="gift"><span class="e">🎁</span>送親友</div><div class="bk-t" data-bkt="move"><span class="e">🏠</span>移到'+other+'</div>';
  document.body.appendChild(dock);bd.dock=dock;bkMoveGhost(x,y);
}
function bkMoveGhost(x,y){var s=+bd.g.dataset.s,now=performance.now(),dt=Math.max(1,now-bd.lt);bd.vx=(x-bd.lx)/dt*16;bd.vy=(y-bd.ly)/dt*16;bd.lx=x;bd.ly=y;bd.lt=now;
  bd.g.style.transform='translate('+(x-s/2)+'px,'+(y-s/2)+'px) scale(1.12)';var t=bkTarget(x,y);bd.dock.querySelectorAll('.bk-t').forEach(function(d){d.classList.toggle('over',d===t)})}
function bkTarget(x,y){var el=document.elementFromPoint(x,y);return el&&el.closest('[data-bkt]')}
function bkClean(){if(bd){bd.g.remove();bd.dock.remove()}bd=null}
function bkPutBack(bs){bs.forEach(function(b,i){Matter.Body.setPosition(b,{x:BK.R+Math.random()*(BK.W-2*BK.R),y:-BK.R*2-i*BK.R});Matter.Body.setVelocity(b,{x:0,y:0});Matter.Composite.add(BK.eng.world,b)})}
function bkFx(x,y,emo){var f=document.createElement('div');f.className='bk-pop e';f.textContent=emo;f.style.left=x+'px';f.style.top=y+'px';document.body.appendChild(f);setTimeout(function(){f.remove()},800);if(!reduceMotion)crumbs(x,y)}
function bkDo(a,bs,x,y){var it0=byId(bs[0].iid);
    if(a==='eat'&&it0.cat==='slice'){bkPutBack(bs);eatPanel(it0);return}
    if(a==='eat'&&typeof eaPanel==='function'){bkPutBack(bs);eaPanel(it0,uq(it0,bs[0].kind));return}
    if(a==='eat'){if(bs.length>1)bkPutBack(bs.slice(1));var q=uq(it0,bs[0].kind);snap('吃掉 '+it0.name);it0.qty=Math.max(0,Math.round((it0.qty-q)*10)/10);
      eaten.unshift({d:md(TODAY),n:it0.name,b:it0.brand,per:q,id:it0.id});if(it0.qty<=0)it0.status='done';render();bkFx(x,y,'😋');
      if(it0.status==='done')afterEat(it0);else{toast('😋 吃了 '+it0.name+'，順手記一下心得',true);setTimeout(function(){reviewSheet(0)},700)}return}
    if(a==='gift'){snap('送出 '+it0.brand);bs.forEach(function(b){var it=byId(b.iid),q=uq(it,b.kind);it.qty=Math.max(0,Math.round((it.qty-q)*10)/10);eaten.unshift({d:md(TODAY),n:it.name,b:it.brand,per:q,id:it.id,gift:true});if(it.qty<=0)it.status='done'});
      render();bkFx(x,y,'🎁');toast('🎁 送出 '+bs.length+' 個 '+it0.brand,true);return}
    if(a==='move'){var to=HOMES[1-HOMES.indexOf(here)];snap('移到'+to);bs.forEach(function(b,i){var it=byId(b.iid),q=uq(it,b.kind);
        var dest=items.find(function(x){return x.status==='fridge'&&x.home===to&&x.name===it.name&&x.brand===it.brand});
        if(!dest){dest=JSON.parse(JSON.stringify(it));dest.id='m'+Date.now().toString(36)+i;dest.qty=0;dest.home=to;items.push(dest)}
        dest.qty=Math.round((dest.qty+q)*10)/10;it.qty=Math.max(0,Math.round((it.qty-q)*10)/10);if(it.qty<=0)items.splice(items.indexOf(it),1)});
      render();bkFx(x,y,'🚚');toast('🏠 '+bs.length+' 個移到'+to,true);return}
}
function bkEnd(x,y){
  var t=bkTarget(x,y),bs=bd.bs,vx=bd.vx,vy=bd.vy,r=BK.cv.getBoundingClientRect();bkClean();
  if(t){bkDo(t.dataset.bkt,bs,x,y);return}
  if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom){var cap=22,M=Matter;bs.forEach(function(b,i){M.Body.setPosition(b,{x:Math.min(BK.W-BK.R,Math.max(BK.R,x-r.left+(i%3-1)*BK.R*.8)),y:Math.min(BK.H-BK.R,y-r.top)-Math.floor(i/3)*BK.R});
    M.Body.setVelocity(b,{x:Math.max(-cap,Math.min(cap,vx)),y:Math.max(-cap,Math.min(cap,vy))});M.Composite.add(BK.eng.world,b)})}
  else bkPutBack(bs);
}
/* --- order cards --- */
function ocardHTML(o,list,st){
  var minis='',cnt=0;list.forEach(function(it){unitsOf(it).forEach(function(k){if(cnt++<14)minis+='<img class="oc-mini'+(k.indexOf(':')>0?' half':'')+'" src="'+catImg(it.cat)+'" alt="">'})});if(cnt>14)minis+='<span class="oc-more">+'+(cnt-14)+'</span>';
  var bs={};list.forEach(function(it){bs[it.brand]=1});
  var bl=o.source==='shop'&&brandLogoSrc(o.seller||Object.keys(bs)[0]||'');var logo=bl?'<span class="oc-logo"><img class="oc-blogo" src="'+esc(bl)+'" alt=""></span>':o.platform&&PLAT[o.platform]?'<span class="oc-logo" title="'+o.platform+'">'+PLAT[o.platform].svg+'</span>':'<span class="oc-logo e">'+(SOURCE[o.source]||SOURCE['']).emoji+'</span>';
  var name=esc(o.seller||Object.keys(bs).join('、')||'未命名訂單');
  var tag=o.source?'<span class="oc-tag" style="--sc:'+srcColor(o.source)+'"><span class="l">'+esc(srcLabel(o.source))+'</span><span class="s">'+esc(SRCS[o.source]||srcLabel(o.source))+'</span></span>':'<span class="oc-tag unset">未填來源</span>';
  var meta=st.id==='making'&&o.sentOn&&!meetup(o)?'<span class="oc-meta go">🚚 '+md(parseD(o.sentOn))+' 已寄出 · 約 '+md(addDays(parseD(o.sentOn),2))+'–'+(function(x,y){return x.getMonth()===y.getMonth()?y.getDate():md(y)})(addDays(parseD(o.sentOn),2),addDays(parseD(o.sentOn),4))+' 到</span>':st.id==='making'?(o.date?(meetup(o)?'<span class="oc-meta'+(parseD(o.date)<=TODAY?' go':'')+'">'+meetLabel(o)+'</span>':shipped(o)?'<span class="oc-meta go">🚚 運送中</span>':'<span class="oc-meta">預計 '+md(parseD(o.date))+' 出貨</span>'):'<span class="oc-meta">出貨日未填</span>'):o.due?'<span class="oc-meta go">⏰ '+md(parseD(o.due))+' 前取件</span>':'<span class="oc-meta go">'+(PICKUP[o.pickup]||'')+' '+esc(o.pickup||'')+'取件</span>';
  if(oedit===o.id)return oeditHTML(o,list,st);
  var open=oexp[o.id],acts=open?'<div class="oc-acts">'+oValid(st.id).map(function(to){return '<button type="button" class="mini" data-omv="'+o.id+'|'+st.id+'|'+to+'">'+(to==='shipping'?'📦 到店了':to==='fridge'?'🧊 放進'+here+'冷凍庫':'↩ 移回製作中')+'</button>'}).join('')+'</div>':'',rows=open?'<div class="oc-items">'+list.map(function(it){var c=cat(it.cat);return '<button type="button" class="oc-it" data-oit="'+it.id+'"><img src="'+catImg(it.cat)+'" alt=""><span class="nm">'+esc(it.name)+'</span><span class="q">'+fmt(it.qty)+' '+iu(it)+'</span></button>'}).join('')+'</div>':'';rows=(open?omDetail(o):'')+rows+acts;
  return '<div class="ocard'+(open?' open':'')+'" style="--sc:'+srcColor(o.source)+'" data-oc="'+o.id+'" data-ost="'+st.id+'" tabindex="0" role="button" aria-expanded="'+!!open+'" aria-label="'+name+'，拖到下一欄，點一下看品項"><div class="oc-top">'+logo+'<span class="oc-name">'+name+'</span>'+(o.ono||o.mail?'<span class="om-chip">✉ 已連信</span>':'')+tag+'<button type="button" class="oc-edit" data-oedit="'+o.id+'" aria-label="修改這筆訂單" title="修改">✎</button></div><div class="oc-bot"><span class="oc-minis">'+minis+'</span>'+meta+'</div>'+rows+'</div>';
}
/* edit in place: the card's own fields turn into inputs */
function oeditHTML(o,list,st){
  var id=o.id,shop=o.source==='shop',sel=function(k,opts,cur,lbl){return '<select data-oid="'+id+'" data-ok="'+k+'" aria-label="'+lbl+'">'+opts.map(function(p){return '<option value="'+p[0]+'"'+((cur||'')===p[0]?' selected':'')+'>'+p[1]+'</option>'}).join('')+'</select>'};
  var logo=!shop&&o.platform&&PLAT[o.platform]?'<span class="oc-logo">'+PLAT[o.platform].svg+'</span>':'<span class="oc-logo e">'+(SOURCE[o.source]||SOURCE['']).emoji+'</span>';
  var plat=shop?'':'<label class="oce-plat">'+logo+sel('platform',[['','平台']].concat(Object.keys(PLAT).map(function(k){return [k,PLAT[k].label]})),o.platform,'平台')+'</label>';
  var n=Object.keys(oSel).filter(function(k){return oSel[k]}).length;
  return '<div class="oce" data-oce="'+id+'" data-ost="'+st.id+'">'+
    '<div class="oce-r">'+(shop?logo:plat)+'<input class="oce-name" data-oid="'+id+'" data-ok="seller" value="'+esc(o.seller||'')+'" placeholder="'+(shop?'店家名稱':o.source==='group'?'團主名稱':'對方帳號')+'" aria-label="名稱">'+
      sel('source',Object.keys(SOURCE).filter(function(k){return k}).map(function(k){return [k,SOURCE[k].label]}).concat([['','未填來源']]),o.source,'來源')+'</div>'+
    '<div class="oce-r sm"><span class="e" aria-hidden="true">📅</span><input type="date" data-oid="'+id+'" data-ok="date" value="'+(o.date||'')+'" aria-label="出貨日"><span class="lb">出貨 ·</span><span class="lb">取件</span>'+sel('pickup',Object.keys(PICKUP).map(function(k){return [k,k]}),o.pickup,'取件方式')+'</div>'+
    omBindHTML(o)+'<div class="oce-items">'+list.map(function(it){var c=cat(it.cat);return '<div class="oce-it"><input type="checkbox" data-osel="'+it.id+'"'+(oSel[it.id]?' checked':'')+' aria-label="選 '+esc(it.name)+'"><img src="'+catImg(it.cat)+'" alt=""><span class="nm">'+esc(it.name)+'</span><input type="number" min="0" step="0.5" inputmode="decimal" data-oq="'+it.id+'" value="'+it.qty+'" aria-label="'+esc(it.name)+' 數量"><span class="u">'+iu(it)+'</span></div>'}).join('')+'</div>'+
    '<div class="oce-foot"><button type="button" class="mini" data-osplit="'+id+'"'+(n&&n<list.length?'':' disabled')+'>✂️ 勾選的拆成新訂單</button><button type="button" class="mini oce-del'+(odelArm===id?' danger':'')+'" data-odel="'+id+'">'+(odelArm===id?'確定刪？連同 '+list.length+' 項':'🗑 刪掉這筆')+'</button><button type="button" class="btn sm primary" data-oedone>完成</button></div></div>';
}
var op=null,od=null;
function oMove(k,from,to,cx,cy){var e={clientX:cx,clientY:cy},its=items.filter(function(x){return x.order===k&&x.status===from});if(!its.length)return;

    if(to==='fridge'){putAway(its.map(function(x){return x.id}),here,{x:e.clientX,y:e.clientY});return}
    if(to==='shipping'){snap('到店 '+oname(ORDERS[k]||{}));its.forEach(function(x){moveTo(x,'shipping');place(x,null)});var oo=ORDERS[k];if(oo){oo.arrived=true;oo.arrivedOn=isoD(TODAY)}render();toast('📦 '+its.length+' 項 → 已抵達',true);return}
    if(to==='making'){snap('整筆移回製作中');omBack(k);its.forEach(function(x){moveTo(x,'making');place(x,null)});render();toast('🏭 '+its.length+' 項 → 製作中',true);return}
}
function oValid(from){return from==='making'?['shipping','fridge']:['making','fridge']}
document.addEventListener('pointerdown',function(e){var c=e.target.closest('.ocard');if(!c||e.button>0||e.target.closest('.oc-edit,.oc-it,.oc-acts,.om-det'))return;if(e.pointerType==='touch'||isPhone())return;e.preventDefault();op={el:c,k:c.dataset.oc,from:c.dataset.ost,x:e.clientX,y:e.clientY}});
document.addEventListener('pointermove',function(e){
  if(od){od.g.style.transform='translate('+(e.clientX-od.dx)+'px,'+(e.clientY-od.dy)+'px)';var z=oZone(e.clientX,e.clientY);
    document.querySelectorAll('.col[data-drop],#bkBox,[data-mtab]').forEach(function(x){x.classList.toggle('o-over',x===z||(z&&z.id==='bkBox'&&x.classList.contains('st-fridge')))});return}
  if(op&&Math.hypot(e.clientX-op.x,e.clientY-op.y)>6){var r=op.el.getBoundingClientRect(),g=op.el.cloneNode(true);g.classList.add('o-ghost');g.style.width=r.width+'px';document.body.appendChild(g);op.el.classList.add('lifted');
    od={k:op.k,from:op.from,el:op.el,g:g,dx:op.x-r.left,dy:op.y-r.top};op=null;document.body.classList.add('odrag');
    oValid(od.from).forEach(function(s){document.querySelectorAll('.col[data-drop="'+s+'"],[data-mtab="'+s+'"]').forEach(function(c){c.classList.add('o-ok')})});
    od.g.style.transform='translate('+(e.clientX-od.dx)+'px,'+(e.clientY-od.dy)+'px)'}
});
function oZone(x,y){var el=document.elementFromPoint(x,y);if(!el)return null;var b=el.closest('#bkBox');if(b)return b;
  var tb=el.closest('[data-mtab]');if(tb&&od&&oValid(od.from).indexOf(tb.dataset.mtab)>=0)return tb; /* phone: drop on the stage tabs */
  return el.closest('.col.o-ok')}
document.addEventListener('pointerup',function(e){
  if(od){var z=oZone(e.clientX,e.clientY),k=od.k,from=od.from;od.g.remove();od.el.classList.remove('lifted');document.body.classList.remove('odrag');
    document.querySelectorAll('.o-ok,.o-over').forEach(function(x){x.classList.remove('o-ok','o-over')});od=null;justDragged=true;setTimeout(function(){justDragged=false},50);
    if(!z)return;oMove(k,from,z.id==='bkBox'?'fridge':(z.dataset.mtab||z.dataset.drop),e.clientX,e.clientY);
    return}
  op=null;
});
/* --- notebook --- */
var _imp=importState;importState=function(s){_imp(s);if(mode!=='local')return;
  /* the sheet has no freezer dates yet; for the mockup only, Kaohsiung stock counts as old so the "eat soon" shake is visible */
  items.forEach(function(it){if(it.status==='fridge'&&!it.added)it.added=isoD(addDays(TODAY,it.home==='高雄'?-25:-6))})};
function eCat(e){var it=e.id&&byId(e.id);return (it&&it.cat)||e.cat||'other'}
function eMonth(e){var m=/^(\d{1,2})\/\d{1,2}$/.exec(e.d||'');return m?+m[1]:0}
function eKey(e){var m=/^(\d{1,2})\/(\d{1,2})$/.exec(e.d||'');return m?(+m[1])*100+(+m[2]):-1}
var nbPick='all',nbQ='',nbSort='new',nbView='card';
function nbKey(e){return nbGroup==='cat'?eCat(e):nbGroup==='brand'?e.b:String(eMonth(e))}
function nbTitle(k){return nbGroup==='cat'?'<span class="nb-gi">'+catIco(cat(k))+'</span>'+esc(cat(k).label):nbGroup==='brand'?esc(k):(k==='0'?'沒記日期':k+' 月')}
function nbStars(r){r=+r||0;if(!r)return '<span class="nb-unr">還沒評分</span>';var h='<span class="nb-stars" aria-label="'+r+' 顆星">';for(var i=0;i<5;i++)h+='<span class="st" style="--f:'+Math.max(0,Math.min(1,r-i))*100+'%">★</span>';return h+'</span>'}
function nbCard(x){var e=x.e,i=x.i,c=cat(eCat(e));
  var tile=function(k,v,u){return '<div class="nb-tile"><span class="k">'+k+'</span><b>'+v+'</b>'+(u?'<span class="u">'+u+'</span>':'')+'</div>'};
  var row=function(lbl,f,ph){return '<div class="nb-row"><span>'+lbl+'</span><input data-nbf="'+f+'" data-i="'+i+'" value="'+esc(e[f]||'')+'" placeholder="'+ph+'" aria-label="'+lbl+'"></div>'};
  var open=nbOpen[i],file='<input type="file" accept="image/*" data-nbfile="'+i+'" hidden>';
  var photo=!open?'':e.photo?'<label class="nb-photo"><img src="'+e.photo+'" alt="'+esc(e.n)+'的照片"><span class="nb-chg">換照片</span>'+file+'</label>':'<label class="nb-addph"><span class="e" aria-hidden="true">📷</span>加照片'+file+'</label>';
  return '<article class="nb-card'+(open?' open':'')+'" data-nbo="'+i+'" aria-expanded="'+!!open+'">'+(e.photo&&open?photo:'')+
    '<div class="nb-in"><div class="nb-tags">'+(nbGroup==='cat'?'':'<span class="nb-cat">'+esc(c.label)+'</span>')+(nbGroup==='brand'?'':brandChip(e.b,1))+(e.photo&&!open?'<span class="nb-hasph" title="有照片">📷</span>':'')+'<span class="nb-chev" aria-hidden="true">'+(open?'▴':'▾')+'</span></div>'+(open&&!e.photo?photo:'')+
    '<h3 class="nb-n">'+esc(e.n)+'</h3>'+
    '<div class="nb-tiles">'+tile('評分',e.r?fmt(+e.r):'—',e.r?'顆星':'')+tile('吃的日期',/^\d/.test(e.d||'')?e.d:'—','')+tile('吃了',e.per===.5?'半':fmt(e.per||1),c.unit)+tile('回購',e.rebuy||'—','')+'</div>'+
    '<div class="nb-table"><div class="nb-th">心　得</div>'+
      '<div class="nb-row"><span>評分</span><button type="button" class="nb-rate" data-review="'+i+'">'+nbStars(e.r)+'</button></div>'+
      row('口感','texture','例如 Q 彈、偏硬')+row('內餡','filling','例如 很多、偏甜')+
      '<div class="nb-row"><span>會回購嗎</span><span class="nb-yn">'+['會','再想想','不會'].map(function(v){return '<button type="button" data-nbrb="'+i+'" data-v="'+v+'" aria-pressed="'+(e.rebuy===v)+'">'+v+'</button>'}).join('')+'</span></div>'+
      '<button type="button" class="nb-note'+(e.note?'':' empty')+'" data-review="'+i+'">'+(e.note?esc(e.note):'✎ 寫幾句心得')+'</button></div></div></article>'}
function notebookHTML(){
  var all=[];eaten.forEach(function(e,i){if(!e.gift)all.push({e:e,i:i})});
  var counts={},order=[];all.forEach(function(x){var k=nbKey(x.e);if(!(k in counts)){counts[k]=0;order.push(k)}counts[k]++});
  if(nbGroup==='cat')order.sort(function(a,b){return CATS.findIndex(function(c){return c.id===a})-CATS.findIndex(function(c){return c.id===b})});
  else if(nbGroup==='brand')order.sort(function(a,b){return counts[b]-counts[a]});else order.sort(function(a,b){return (+b)-(+a)});
  if(nbPick!=='all'&&!(nbPick in counts))nbPick='all';
  var q=nbQ.trim().toLowerCase(),list=all.filter(function(x){return (nbPick==='all'||nbKey(x.e)===nbPick)&&(!q||(x.e.n+x.e.b+(x.e.note||'')).toLowerCase().indexOf(q)>=0)});
  list.sort(nbSort==='rate'?function(a,b){return (+b.e.r||0)-(+a.e.r||0)}:function(a,b){return eKey(b.e)-eKey(a.e)});
  var h='<section class="sec nb nb-fit">'+
    '<div class="nb-bar"><div class="homeseg" role="group" aria-label="分類方式">'+[['cat','依種類'],['date','依日期'],['brand','依品牌']].map(function(t){return '<button type="button" data-nbg="'+t[0]+'" aria-pressed="'+(nbGroup===t[0])+'">'+t[1]+'</button>'}).join('')+'</div>'+
    '<div class="homeseg" role="group" aria-label="顯示方式"><button type="button" data-nbv="card" aria-pressed="'+(nbView==='card')+'">卡片</button><button type="button" data-nbv="table" aria-pressed="'+(nbView==='table')+'">一覽表</button></div></div>'+
    '<div class="nb-pills"><button type="button" class="nb-pill" data-nbp="all" aria-pressed="'+(nbPick==='all')+'">全部<span class="n">'+all.length+'</span></button>'+
      order.map(function(k){return '<button type="button" class="nb-pill" data-nbp="'+esc(k)+'" aria-pressed="'+(nbPick===k)+'">'+nbTitle(k)+'<span class="n">'+counts[k]+'</span></button>'}).join('')+'</div>'+
    '<div class="nb-bar"><input class="nb-q" id="nbQ" type="search" value="'+esc(nbQ)+'" placeholder="搜尋品名、品牌或心得" aria-label="搜尋心得"><label class="nb-sort">排序 <select id="nbSort"><option value="new"'+(nbSort==='new'?' selected':'')+'>最近吃的</option><option value="rate"'+(nbSort==='rate'?' selected':'')+'>評分高到低</option></select></label></div>';
  h+='<div class="nb-body">';
  if(!list.length)return h+'<div class="card note">'+(all.length?'沒有符合的心得。':'還沒有吃掉的紀錄。從冷凍庫把貝果拖到 😋，就會出現在這裡。')+'</div></div></section>';
  if(nbView==='table')return h+'<div class="nb-tblwrap"><table class="nb-tbl"><thead><tr><th>品名</th><th>品牌</th><th>日期</th><th>評分</th><th>會回購</th><th>心得</th></tr></thead><tbody>'+
    list.map(function(x){var e=x.e;return '<tr data-review="'+x.i+'"><td><span class="nb-ti">'+catIco(cat(eCat(e)))+'</span>'+esc(e.n)+'</td><td>'+brandChip(e.b,1)+'</td><td>'+(/^\d/.test(e.d||'')?e.d:'—')+'</td><td>'+nbStars(e.r)+'</td><td>'+(e.rebuy||'—')+'</td><td class="nt">'+esc(e.note||'')+'</td></tr>'}).join('')+'</tbody></table></div></div></section>';
  var groups={},go=[];list.forEach(function(x){var k=nbKey(x.e);if(!groups[k]){groups[k]=[];go.push(k)}groups[k].push(x)});
  go.sort(function(a,b){return order.indexOf(a)-order.indexOf(b)});
  go.forEach(function(k){var g=groups[k],rated=g.filter(function(x){return +x.e.r>0}),avg=rated.length?rated.reduce(function(s,x){return s+(+x.e.r)},0)/rated.length:0;
    h+='<div class="nb-series"><div class="nb-sh"><div class="nb-st">'+nbTitle(k)+'</div><span class="nb-cnt">'+g.length+' 篇</span>'+(avg?'<p>平均 '+fmt(Math.round(avg*10)/10)+' ★</p>':'')+'</div>'+
      '<div class="nb-grid">'+g.map(nbCard).join('')+'</div></div>'});
  return h+'</div></section>';
}
document.addEventListener('change',function(e){var t=e.target,en;
  if(t.dataset&&t.dataset.osel!=null){oSel[t.dataset.osel]=t.checked;var b=document.querySelector('[data-osplit]'),box=t.closest('.oce'),n=Object.keys(oSel).filter(function(k){return oSel[k]}).length,all=box?box.querySelectorAll('[data-osel]').length:0;if(b)b.disabled=!(n&&n<all);return}
  if(t.dataset&&t.dataset.oq!=null){var it=byId(t.dataset.oq);if(it){snap('改數量 '+it.name);it.qty=Math.max(0,Math.round((+t.value||0)*10)/10);render()}return}
  if(t.dataset&&t.dataset.nbf!=null){en=eaten[+t.dataset.i];if(en){snap('心得 '+en.n);en[t.dataset.nbf]=t.value.trim()}return}
  if(t.id==='nbSort'){nbSort=t.value;render();return}
  if(t.dataset&&t.dataset.nbfile!=null&&t.files&&t.files[0]){en=eaten[+t.dataset.nbfile];var fr=new FileReader();fr.onload=function(){var im=new Image();im.onload=function(){var s=Math.min(1,900/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*s;c.height=im.height*s;c.getContext('2d').drawImage(im,0,0,c.width,c.height);snap('照片 '+en.n);en.photo=c.toDataURL('image/jpeg',.82);render();toast('📷 照片加好了',true)};im.src=fr.result};fr.readAsDataURL(t.files[0])}
});
document.addEventListener('input',function(e){if(e.target.id==='nbQ'){nbQ=e.target.value;var pos=e.target.selectionStart;render();var q=document.getElementById('nbQ');if(q){q.focus();try{q.setSelectionRange(pos,pos)}catch(_){}}}});
/* --- clicks for the new bits --- */
document.addEventListener('click',function(e){var t;
  if(t=e.target.closest('[data-nbg]')){nbGroup=t.dataset.nbg;nbPick='all';render();return}
  if(t=e.target.closest('[data-nbp]')){nbPick=t.dataset.nbp;render();return}
  if(t=e.target.closest('[data-nbv]')){nbView=t.dataset.nbv;render();return}
  if(t=e.target.closest('[data-nbrb]')){var en=eaten[+t.dataset.nbrb];snap('回購 '+en.n);en.rebuy=en.rebuy===t.dataset.v?'':t.dataset.v;render();return}
  if(t=e.target.closest('[data-fv]')){fView=t.dataset.fv;render();return}
  if(t=e.target.closest('[data-btab]')){bTab=t.dataset.btab;oedit=null;render();window.scrollTo(0,0);return}
  if(t=e.target.closest('[data-oedit]')){oedit=t.dataset.oedit;oSel={};render();var f=document.querySelector('.oce .oce-name');if(f)f.focus();return}
  if(e.target.closest('[data-oedone]')){oedit=null;oSel={};odelArm=null;render();return}
  if(t=e.target.closest('[data-osplit]')){var k0=t.dataset.osplit,o0=ORDERS[k0],ids=Object.keys(oSel).filter(function(x){return oSel[x]&&byId(x)});if(!o0||!ids.length)return;
    snap('拆單');var nid=addOrder({source:o0.source||'',platform:o0.platform||'',seller:'',date:o0.date||null,pickup:o0.pickup||'超商',plan:o0.plan||null,arrived:!!o0.arrived,arrivedOn:o0.arrivedOn||null});
    ids.forEach(function(x){byId(x).order=nid});oSel={};oedit=nid;render();toast('✂️ '+ids.length+' 項拆成新訂單，直接在卡片上改名稱和來源',true);return}
  if(t=e.target.closest('[data-oit]')){editId=t.dataset.oit;delArm=false;render();return}
  if(e.target.closest('.oce'))return;
  if((t=e.target.closest('[data-nbo]'))&&!e.target.closest('button,input,select,label,a,textarea')){var ni=t.dataset.nbo;if(nbOpen[ni])delete nbOpen[ni];else nbOpen[ni]=1;render();return}
  if((t=e.target.closest('.ocard'))&&!justDragged&&!e.target.closest('.om-det')){var ok=t.dataset.oc;if(oexp[ok])delete oexp[ok];else{oexp[ok]=1;folded[ok+t.dataset.ost]=false}render();return}
  if(t=e.target.closest('[data-bk]')){var us=bkBodies();if(!us.length){toast('冷凍庫是空的');return}
    if(t.dataset.bk==='shake'){us.forEach(function(b){Matter.Body.setVelocity(b,{x:(Math.random()-.5)*12,y:-8-Math.random()*8})});return}
    var pool=[];us.forEach(function(b){pool.push(b);if(bkOld(byId(b.iid))){pool.push(b);pool.push(b)}});var b=pool[Math.floor(Math.random()*pool.length)],it=byId(b.iid);
    Matter.Body.setVelocity(b,{x:(Math.random()-.5)*4,y:-14});b.glow=performance.now()+2600;toast('🎲 今天吃：'+it.name+'（'+it.brand+'）');return}
});
document.addEventListener('keydown',function(e){var c=e.target.closest&&e.target.closest('.ocard');if(c&&!e.target.closest('.om-det')&&(e.key==='Enter'||e.key===' ')){e.preventDefault();oexp[c.dataset.oc]=1;folded[c.dataset.oc+c.dataset.ost]=false;render()}});
function fitScreen(){var el=document.querySelector('.board')||document.querySelector('.nb-fit');if(!el)return;var top=el.getBoundingClientRect().top+window.scrollY;
  var de=document.documentElement,h=Math.max(280,Math.round(window.innerHeight-top-16));de.style.setProperty('--fit-h',h+'px');
  var over=de.scrollHeight-window.innerHeight;if(over>0&&h-over>=280)de.style.setProperty('--fit-h',(h-over)+'px')}
var _render=render;render=function(){_render();if(current()==='bread'){fitScreen();bkAttach();requestAnimationFrame(fitScreen);setTimeout(fitScreen,400)}else BK.cv=null};
var bkRT;window.addEventListener('resize',function(){clearTimeout(bkRT);bkRT=setTimeout(function(){fitScreen();if(BK.cv)bkSize()},150)});

/* --- phone: tap a bagel -> action sheet (11/25) --- */
var bkSh=null,bkShAt=0;
function bkSheetClose(){if(bkSh){bkSh.remove();bkSh=null}}
function bkSheet(b){
  bkSheetClose();var it=byId(b.iid);if(!it)return;
  var grp=bkBodies().filter(function(x){var y=byId(x.iid);return y&&y.brand===it.brand}),c=cat(it.cat),other=HOMES[1-HOMES.indexOf(here)],all=false;
  var el=document.createElement('div');el.className='bk-sheet-wrap';
  function draw(){var n=all?grp.length:1;
    el.innerHTML='<div class="bk-scrim" data-bks="x"></div><div class="bk-sheet" role="dialog" aria-label="'+esc(it.name)+'"><div class="bk-grab"></div>'+
      '<div class="bk-sh-h"><img src="'+catImg(it.cat)+'" alt=""><div><b>'+esc(it.name)+'</b><small>'+esc(it.brand)+' · 剩 '+fmt(it.qty)+' '+iu(it)+'</small></div></div>'+
      (grp.length>1?'<div class="homeseg bk-sh-seg" role="group"><button type="button" data-bks="one" aria-pressed="'+!all+'">只這個</button><button type="button" data-bks="all" aria-pressed="'+all+'">整個 '+esc(it.brand)+'（'+grp.length+'）</button></div>':'')+
      '<div class="bk-sh-acts">'+(all?'':'<button type="button" class="eat" data-bks="eat"><span class="e">😋</span>吃掉</button>')+
      '<button type="button" data-bks="gift"><span class="e">🎁</span>送親友'+(n>1?' ×'+n:'')+'</button><button type="button" data-bks="move"><span class="e">🏠</span>移到'+other+(n>1?' ×'+n:'')+'</button></div>'+
      '<button type="button" class="bk-sh-edit" data-bks="edit">✎ 改品名、數量</button></div>'}
  draw();document.body.appendChild(el);bkSh=el;bkShAt=Date.now();
  el.addEventListener('click',function(e){var t=e.target.closest('[data-bks]');if(!t)return;var k=t.dataset.bks;
    if(k==='x'){if(Date.now()-bkShAt<450)return;bkSheetClose();return}
    if(k==='one'||k==='all'){all=k==='all';draw();return}
    if(k==='edit'){bkSheetClose();editId=it.id;delArm=false;render();return}
    var bs=all?grp:[b],r=BK.cv.getBoundingClientRect(),x=r.left+b.position.x,y=r.top+b.position.y;
    bkSheetClose();bs.forEach(function(x){Matter.Composite.remove(BK.eng.world,x)});bkDo(k,bs,x,y)});
}

/* phone mode = touch screen up to tablet size, or any narrow window (11/25) */
function isPhone(){return document.documentElement.classList.contains('phone')}
(function(){function f(){var w=window.innerWidth,c=window.matchMedia&&matchMedia('(pointer:coarse)').matches;document.documentElement.classList.toggle('phone',w<=720||(c&&w<=1100))}f();window.addEventListener('resize',f)})();
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-omv]');if(!t)return;e.stopPropagation();var p=t.dataset.omv.split('|'),r=t.getBoundingClientRect();delete oexp[p[0]];oMove(p[0],p[1],p[2],r.left+r.width/2,r.top)},true);

/* --- sourdough eat panel (11/27): you say how much you ate and how much is left --- */
(function(){var st=document.createElement('style');st.textContent=
'.ep-wrap{position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;padding:16px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}'+
'.ep-scrim{position:absolute;inset:0;background:var(--scrim)}'+
'.ep{position:relative;background:var(--sheet);border:1px solid var(--line);border-radius:16px;padding:16px;width:min(380px,100%);display:flex;flex-direction:column;gap:12px}'+
'.ep h3{margin:0;font-size:16px;line-height:22px}.ep h3 small{display:block;font-size:12px;font-weight:400;color:var(--muted)}'+
'.ep-l{font-size:12px;line-height:1;color:var(--muted)}.ep-r{display:flex;flex-wrap:wrap;gap:6px;align-items:center}'+
'.ep-c{height:32px;padding:0 12px;border-radius:999px;border:1px solid var(--line);background:var(--sheet);color:var(--ink);font:inherit;font-size:13px;line-height:1;display:inline-flex;align-items:center;justify-content:center;cursor:pointer}'+
'.ep-c[aria-pressed="true"]{background:var(--em);border-color:var(--em);color:var(--em-ink);font-weight:700}'+
'.ep-st{display:inline-flex;align-items:center;border:1px solid var(--line);border-radius:10px;overflow:hidden}'+
'.ep-st button{width:36px;height:36px;border:0;background:var(--sheet);color:var(--ink);font-size:16px;line-height:1;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}'+
'.ep-st input{width:56px;height:36px;border:0;border-left:1px solid var(--line);border-right:1px solid var(--line);background:var(--sheet);color:var(--ink);font:inherit;font-size:15px;font-weight:700;text-align:center}'+
'.useg{display:inline-flex;gap:2px;border:1px solid var(--line);border-radius:10px;padding:3px;background:var(--sheet)}'+
'.useg button{height:28px;min-width:40px;padding:0 10px;border:0;border-radius:7px;background:transparent;color:var(--muted);font:inherit;font-size:13px;line-height:1;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}'+
'.useg button[aria-pressed="true"]{background:var(--em);color:var(--em-ink);font-weight:700}'+
'.drawer .useg{margin:0 0 8px}'+
'.ep-h{font-size:12px;line-height:18px;color:var(--muted)}.ep-b{display:flex;gap:8px;justify-content:flex-end}'+
'.uwrap .ub{pointer-events:auto;border:0;background:var(--nav-active);color:var(--ink);height:26px;padding:0 8px;border-radius:7px;font:inherit;font-size:12px;line-height:1;cursor:pointer;display:inline-flex;align-items:center}';
document.head.appendChild(st)})();
var EP_AMT=[['1','1 片'],['2','2 片'],['3','3 片'],['half','半顆'],['whole','整顆']];
function eatPanel(it){
  var old=document.querySelector('.ep-wrap');if(old)old.remove();
  var u=iu(it),amt='2',rem=u==='片'?Math.max(0,it.qty-2):it.qty,el=document.createElement('div');el.className='ep-wrap';
  function remFor(a){var n=+a;if(n&&u==='片')return Math.max(0,it.qty-n);if(a==='half'&&u==='顆')return Math.max(0,it.qty-.5);if(a==='whole'&&u==='顆')return Math.max(0,it.qty-1);return rem}
  function draw(){
    el.innerHTML='<div class="ep-scrim" data-ep="x"></div><div class="ep" role="dialog" aria-label="吃了多少"><h3>😋 '+esc(it.name)+'<small>'+esc(it.brand)+' · 現在記 '+fmt(it.qty)+' '+u+'</small></h3>'+
      '<div class="ep-l">這次吃了</div><div class="ep-r">'+EP_AMT.map(function(a){return '<button type="button" class="ep-c" data-epa="'+a[0]+'" aria-pressed="'+(amt===a[0])+'">'+a[1]+'</button>'}).join('')+'</div>'+
      '<div class="ep-l">剩下</div><div class="ep-r"><span class="ep-st"><button type="button" data-ep="-" aria-label="少一點">−</button><input type="number" min="0" step="'+(u==='片'?1:.5)+'" value="'+fmt(rem)+'" data-epv aria-label="剩下多少"><button type="button" data-ep="+" aria-label="多一點">＋</button></span>'+
      '<span class="useg" role="group" aria-label="單位"><button type="button" data-epu="顆" aria-pressed="'+(u==='顆')+'">顆</button><button type="button" data-epu="片" aria-pressed="'+(u==='片')+'">片</button></span></div>'+
      '<div class="ep-h">'+(u==='顆'?'還不知道切幾片就先不改；切開後把單位換成「片」，填剩下幾片。':'之後再吃就從這個數字往下扣。')+'</div>'+
      '<div class="ep-b"><button type="button" class="btn" data-ep="x">取消</button><button type="button" class="btn primary" data-ep="ok">記下來</button></div></div>'}
  draw();document.body.appendChild(el);
  el.addEventListener('input',function(e){if('epv' in e.target.dataset)rem=Math.max(0,+e.target.value||0)});
  el.addEventListener('click',function(e){var t=e.target.closest('[data-ep],[data-epa],[data-epu]');if(!t)return;
    if(t.dataset.epa){amt=t.dataset.epa;rem=remFor(amt);draw();return}
    if(t.dataset.epu){u=t.dataset.epu;draw();return}
    var k=t.dataset.ep;if(k==='x'){el.remove();return}
    if(k==='-'||k==='+'){var step=u==='片'?1:.5;rem=Math.max(0,Math.round((rem+(k==='+'?step:-step))*10)/10);draw();return}
    if(k==='ok'){var per=+amt||(amt==='half'?LOAF/2:LOAF);snap('吃掉 '+it.name);
      eaten.unshift({d:md(TODAY),n:it.name,b:it.brand,per:per,id:it.id});it.unit=u;it.qty=Math.round(rem*10)/10;if(it.qty<=0)it.status='done';
      el.remove();render();if(it.status==='done')afterEat(it);else{toast('😋 吃了 '+it.name+' '+EP_AMT.filter(function(a){return a[0]===amt})[0][1]+'，剩 '+fmt(it.qty)+' '+u,true);setTimeout(function(){reviewSheet(0)},700)}}
  });
}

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
'.omq-no{margin:0;font-size:13px;line-height:20px;color:var(--muted)}'+
'@media(max-width:720px){.om-l a,.om-l button{height:36px!important}}'+
'.om-l a.omq-2{border-color:var(--line);color:var(--muted)}'+
'.om-l button{height:30px;padding:0 10px;border-radius:8px;border:1px solid var(--em);background:none;color:var(--em);font:inherit;font-size:12px;line-height:1;font-weight:600;display:inline-flex;align-items:center;gap:4px;white-space:nowrap;cursor:pointer}'+
'.om-l{display:flex;flex-wrap:wrap;gap:6px}.om-l a{height:30px;padding:0 10px;border-radius:8px;border:1px solid var(--em);color:var(--em);font-size:12px;line-height:1;font-weight:600;display:inline-flex;align-items:center;gap:4px;text-decoration:none;white-space:nowrap}';
document.head.appendChild(st)})();
function omItems(m){try{return JSON.parse(m.items||'[]')||[]}catch(e){return []}}
function omKnownBrands(){var b={};items.forEach(function(it){if(it.brand&&it.brand!=='未填')b[it.brand]=1});return Object.keys(b).filter(function(k){return k.length>=2})}
/* 12/15: 菓/果 and case/spaces don't break a match; a shop named like 「🥯貝果」 falls back to the brand found first in the item names */
function omNorm(x){return String(x||'').replace(/菓/g,'果').replace(/\s+/g,'').toLowerCase()}
function omBrand(m){var s=omNorm(m.shop),kb=omKnownBrands(),hit=kb.filter(function(b){return s.indexOf(omNorm(b))>=0}).sort(function(a,b){return b.length-a.length})[0];
  if(!hit){var t=omNorm(omItems(m).map(function(x){return x.n}).join(' '));hit=kb.filter(function(b){return t.indexOf(omNorm(b))>=0}).sort(function(a,b){return t.indexOf(omNorm(a))-t.indexOf(omNorm(b))})[0]}
  return hit||m.shop||''}
function orderBrand(o){if(o.seller)return o.seller;var b=items.filter(function(it){return it.order===o.id})[0];return b?b.brand:''}
/* existing orders that look like this mail: same brand, no mail linked yet, not finished */
function omMatches(m){var b=omNorm(omBrand(m));return Object.keys(ORDERS).map(function(k){return ORDERS[k]}).filter(function(o){return !o.ono&&omNorm(orderBrand(o))===b&&items.some(function(it){return it.order===o.id&&it.status!=='done'})})}
function omShipDate(m){var d='';omItems(m).some(function(x){var r=/(\d{1,2})\/(\d{1,2})出貨/.exec(x.n);if(r){d=TODAY.getFullYear()+'-'+pad(+r[1])+'-'+pad(+r[2]);return true}});return d}
function omCleanName(n){return n.replace(/^\d{1,2}\/\d{1,2}出貨\S*\s*/,'').replace(/^\d+[_．.、]\s*/,'').replace(/[＊*]\s*切片/,'（切片）').trim()}
function omIsBread(n){return !/紙箱|提袋|包裝|運費|保冷|袋子|加購/.test(n)}
/* shipping mails fill in 寄出日 and 交貨便單號 on the order they belong to */
var omDone=null;
/* shipping mails fill in 寄出日 / 交貨便單號; 已送達 mails move the order to 待取貨 with the pick-up deadline */
/* 12/15: a ship mail often carries only the store name; the order mail with the same number tells which brands are in it */
function omShopOrder(m){var sib=m.ono?OM.filter(function(x){return x!==m&&x.ono===m.ono&&x.kind==='order'}):[],all=[m].concat(sib);
  if(sib.some(function(x){return x.st==='ask'||x.st==='skip'}))return [];/* she undid / rejected its order mail: don't guess a card by name */
  var txt=omNorm(all.map(function(x){return (x.shop||'')+' '+(x.kind==='order'?omItems(x).map(function(y){return y.n}).join(' '):'')}).join(' '));if(!txt)return [];
  var keys=all.map(function(x){return omNorm(omBrand(x))}).filter(Boolean);
  function omDays(a,b){return Math.round((Date.parse(a)-Date.parse(b))/864e5)}
  /* one combined parcel (e.g. a group buyer's 「手夫+yolan」) reaches the oldest open card of each brand in it */
  var best={};Object.keys(ORDERS).forEach(function(k){var o=ORDERS[k];if((o.arrived&&!items.some(function(x){return x.order===k&&x.status==='making'}))||(o.ono&&m.ono&&o.ono!==m.ono)||(o.date&&m.d&&omDays(m.d,o.date)<-14))return;
    var cb=[o.seller].concat(items.filter(function(it){return it.order===k}).map(function(it){return it.brand})).map(omNorm).filter(function(x,i,a){return x&&a.indexOf(x)===i});
    cb.forEach(function(b){if(keys.indexOf(b)<0&&!(b.length>=2&&txt.indexOf(b)>=0))return;if(!best[b]||(o.date||'')<(ORDERS[best[b]].date||''))best[b]=k})});
  var ex=Object.keys(best).filter(function(b){return keys.indexOf(b)>=0});if(ex.length)best=ex.reduce(function(r,b){r[b]=best[b];return r},{});
  return Object.keys(best).map(function(b){return best[b]}).filter(function(k,i,a){return a.indexOf(k)===i})}
function omApply(){if(omDone===OM)return;omDone=OM;OM.forEach(function(m){if(m.kind!=='ship'&&m.kind!=='arrive')return;
  var hit=m.ono?Object.keys(ORDERS).filter(function(k){return ORDERS[k].ono===m.ono}):[];if(!hit.length)hit=omShopOrder(m);else if(m.kind==='arrive'&&m.st!=='skip')omShopOrder(m).forEach(function(k){if(hit.indexOf(k)<0)hit.push(k)});/* 12/16: one parcel can hold several shops' cards (手夫+yolan) */
  var one=hit.length===1;hit.forEach(function(k){var o=ORDERS[k];
  if(m.ono&&!o.ono){o.ono=m.ono;var om=OM.filter(function(x){return x.ono===m.ono&&x.kind==='order'})[0];if(om){if(!o.mail)o.mail=om.link;if(!o.url)o.url=om.url;if(one&&!o.total)o.total=om.total;if(!o.store)o.store=om.store}}
  if(m.kind==='ship'&&!o.track)o.track=m.track;if(m.kind==='ship'&&!o.sentOn&&m.sent)o.sentOn=m.sent;if(m.kind==='ship'&&o.sentOn&&o.date!==o.sentOn)o.date=o.sentOn
  if(m.kind==='arrive'&&m.arr&&o.arrived&&o.arrivedOn!==m.arr&&!(o.date&&m.arr<o.date))o.arrivedOn=m.arr;/* 12/4: the arrival mail is the real 到店日, even if the card was moved by hand earlier */if(m.kind==='arrive'&&(m.code||m.arr)&&m.st!=='skip'&&!(o.date&&m.arr&&m.arr<o.date)){if(!o.code){o.code=m.code;o.due=m.due}var grp=omGroup(o.id),mv=items.filter(function(it){return grp.indexOf(it.order)>=0&&it.status==='making'});grp.forEach(function(g){var go=ORDERS[g];if(go&&!go.arrived){go.arrived=true;go.arrivedOn=m.arr||isoD(TODAY)}});mv.forEach(function(it){it.status='shipping'});/* 12/16: a merged card (併單) is one box - every order in it arrives together */if(mv.length)omArr.push({oid:o.id,mid:m.id,ids:mv.map(function(x){return x.id}),nm:mv.map(function(x){return x.brand}).filter(function(b,i,l){return b&&b!=='未填'&&l.indexOf(b)===i}).join('＋')})}})});
  /* 12/16: only a real arrival notice (到店日 or 取貨代碼) moves it; a planned ship date never does. Save so every device knows */
  if(omArr.length)setTimeout(scheduleSave,0)}
function omArrToast(){if(!omArr.length)return;var ar=omArr;omArr=[];omArrU=ar;
  toast('📦 '+ar.map(function(a){return a.nm||oname(ORDERS[a.oid]||{})||'這筆'}).join('、')+' 到店了，已移到已抵達',false,'<button type="button" data-omarr="1">復原</button>')}
var omArr=[],omArrU=[];
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-omarr]');if(!t)return;e.stopPropagation();
  var ar=omArrU;omArrU=[];if(!ar.length)return;
  ar.forEach(function(a){var o=ORDERS[a.oid];if(!o)return;var grp=omGroup(a.oid);items.forEach(function(x){if(a.ids.indexOf(x.id)>=0&&grp.indexOf(x.order)>=0&&x.status==='shipping')x.status='making'});
    grp.forEach(function(g){var go=ORDERS[g];if(go){go.arrived=false;go.arrivedOn=null}});o.code='';o.due='';var m=OM.filter(function(y){return y.id===a.mid})[0];if(m)omSet(m,'skip')});/* the mail is set aside (saved), so it never moves it again */
  render();scheduleSave();if(toastEl)toastEl.hidden=true;toast('已移回製作中')},true);
function omSet(m,st){m.st=st;if(window.google&&google.script&&google.script.run)google.script.run.withFailureHandler(function(){toast('訂單信狀態沒存到，等一下再試')}).setOrderMail(m.id+'|'+st)}
function omLink(o,m){o.ono=m.ono;o.mail=m.link;o.url=m.url;o.total=m.total;o.store=m.store;if(!(+o.fee)&&m.fee)o.fee=m.fee;if(!o.source)o.source='shop';if(!o.seller)o.seller=omBrand(m);omDone=null;omApply()}
/* 12/15: order mails link themselves when exactly one open card of that brand fits; a second copy of a linked number just closes */
function omAuto(){OM.forEach(function(m){if(m.kind!=='order'||m.st!=='new')return;
  if(m.ono&&Object.keys(ORDERS).some(function(k){return ORDERS[k].ono===m.ono})){omSet(m,'linked');return}
  var kb=omKnownBrands(),it=omNorm(omItems(m).map(function(y){return y.n}).join(' '));if(kb.filter(function(b){return it.indexOf(omNorm(b))>=0}).length>1)return;/* a parcel of several brands: ask */
  var mt=omMatches(m).filter(function(o){return !meetup(o)&&!(o.date&&m.d&&Math.abs((Date.parse(m.d)-Date.parse(o.date))/864e5)>21)});if(mt.length!==1)return;
  var o=mt[0],b=omBrand(m);omUndo[m.id]={oid:o.id,prev:JSON.stringify(o),items:JSON.stringify(items.filter(function(x){return x.order===o.id}))};omLink(o,m);omSet(m,'linked');setTimeout(scheduleSave,0);
  toast('🔗 '+b+'的訂購信自動接上這筆訂單',false,'<button type="button" data-omauto="'+esc(m.id)+'">復原</button>')})}
var omUndo={};
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-omauto]');if(!t)return;e.stopPropagation();
  var id=t.dataset.omauto,u=omUndo[id],m=OM.filter(function(x){return x.id===id})[0];if(!u)return;delete omUndo[id];
  ORDERS[u.oid]=JSON.parse(u.prev);var back={};JSON.parse(u.items).forEach(function(x){back[x.id]=x});items=items.map(function(x){return back[x.id]||x});
  if(m)omSet(m,'ask');omDone=null;render();scheduleSave();if(toastEl)toastEl.hidden=true;toast('已復原，這封信改成問你')},true);
function omStrip(){omAuto();omApply();
  var list=OM.filter(function(m){return (m.st==='new'||m.st==='ask')&&(m.kind==='order'||m.kind==='cancel')});if(!list.length)return '';
  return list.map(function(m){var b=omBrand(m);
    if(m.kind==='cancel')return '<div class="om-sug"><div class="om-h"><span class="e">📭</span>'+esc(b)+' 有一筆訂單取消了<small>'+esc(m.d)+'</small></div><p>取消單號 '+esc(m.ono)+'。如果貝果頁有這筆訂單，記得刪掉。</p><div class="om-b">'+(m.link?'<a class="mini" href="'+esc(m.link)+'" target="_blank" rel="noopener">✉ 看原信</a>':'')+'<button type="button" class="mini" data-oml="'+m.id+'|skip">知道了</button></div></div>';
    var its=omItems(m).filter(function(x){return omIsBread(x.n)}),mt=omMatches(m)[0];
    return '<div class="om-sug"><div class="om-h"><span class="e">📬</span>信箱找到 1 筆訂單<small>'+(/myship|sp88/.test(m.link+m.url)||m.ono?'賣貨便 · ':'')+esc(m.d)+'</small></div>'+
      '<p><b>'+esc(b)+'</b>'+(its.length?' · '+its.map(function(x){return esc(omCleanName(x.n))+' ×'+x.q+' $'+x.p}).join('、'):' · 品項要自己補')+(m.fee?' · 運費 $'+m.fee:'')+(m.store?' · 7-11 '+esc(m.store)+(m.pay?' · '+esc(m.pay):''):'')+'</p>'+
      (mt?'<p>看起來是你已經建好的「'+esc(orderBrand(mt))+(mt.date?' '+md(parseD(mt.date))+' 出貨':'')+'」那筆。</p>':'')+
      '<div class="om-b">'+(mt?'<button type="button" class="mini pri" data-oml="'+m.id+'|link|'+mt.id+'">🔗 接到這筆訂單</button>':'')+'<button type="button" class="mini'+(mt?'':' pri')+'" data-oml="'+m.id+'|new">＋ '+(mt?'另外建新訂單':'建成訂單')+'</button><button type="button" class="mini" data-oml="'+m.id+'|skip">不是貝果</button></div></div>'}).join('');
}
function omNew(m){var b=omBrand(m),d=omShipDate(m),oid=addOrder({source:'shop',platform:'',seller:b,date:d||null,pickup:'超商',plan:here,arrived:false});
  omItems(m).filter(function(x){return omIsBread(x.n)}).forEach(function(x){var nm=omCleanName(x.n),sl=/切片|酸種/.test(x.n),g=sl?{cat:'slice',guess:false}:guessCat(nm,'',null);
    items.push({id:nid('i'),name:nm,qty:x.q,cat:g.cat,unit:g.cat==='slice'?'顆':'',guess:g.guess,brand:b,status:'making',order:oid,home:null,price:x.p})});
  omLink(ORDERS[oid],m);return oid}
/* 12/15: a parcel order always gets a way to check it, even when no mail matched (or the mail was deleted) */
function omParcel(o){return !meetup(o)&&(o.source==='shop'||o.pickup==='超商')}
function omGmail(o){var s=(o.seller||orderBrand(o)||'').trim(),v=[s];if(/果/.test(s))v.push(s.replace(/果/g,'菓'));if(/菓/.test(s))v.push(s.replace(/菓/g,'果'));
  var q=o.ono?o.ono:v.filter(Boolean).map(function(x){return '"'+x+'"'}).join(' OR ');return q?'https://mail.google.com/mail/#search/'+encodeURIComponent(q):''}
function omDetail(o){if(!(o.ono||o.mail||o.url||o.track)){if(!omParcel(o))return '';
    return '<div class="om-det"><p class="omq-no">還沒對到這筆的信。</p><div class="om-l"><a href="'+TRACK_URL+'" target="_blank" rel="noopener">🔍 訂單查詢 ↗</a>'+(omGmail(o)?'<a class="omq-2" href="'+esc(omGmail(o))+'" target="_blank" rel="noopener">✉ 在信箱找這筆 ↗</a>':'')+'</div></div>'}
  var src=OM.filter(function(m){return m.kind==='order'&&m.ono&&m.ono===o.ono})[0],od=src&&src.d,sent=o.sentOn,arr=o.arrived;
  function step(on,now,t){return '<div class="'+(on?'on':now?'now':'')+'"><i></i><span>'+t+'</span></div>'}
  var eta=sent?md(addDays(parseD(sent),2))+'–'+md(addDays(parseD(sent),4)):'寄出後 2–3 天';
  var tr=meetup(o)?'':'<div class="om-tr">'+step(!!od||!!o.ono,false,'訂單成立<br>'+(od?md(parseD(od)):'—'))+step(!!sent,!sent,'賣家寄出<br>'+(sent?md(parseD(sent)):'等寄出'))+step(!!arr,!!sent&&!arr,arr?'已到店<br>'+(o.arrivedOn?md(parseD(o.arrivedOn)):''):'預計到店<br>'+eta)+step(false,!!arr,'取件<br>到店 4 天內')+'</div>';
  var kv='<dl class="om-kv">'+(o.ono?'<dt>訂單編號</dt><dd>'+esc(o.ono)+'</dd>':'')+(o.track?'<dt>交貨便單號</dt><dd>'+esc(o.track)+'</dd>':'')+(o.due?'<dt>取件期限</dt><dd>'+md(parseD(o.due))+' 前</dd>':'')+(o.code?'<dt>取貨代碼</dt><dd>'+esc(o.code)+'</dd>':'')+(o.store?'<dt>取貨</dt><dd>7-11 '+esc(o.store)+'</dd>':'')+(+o.total?'<dt>'+(src&&/取貨付款/.test(src.pay)?'到店要付':'總額')+'</dt><dd>$'+o.total+'</dd>':'')+'</dl>';
  var no=o.track||o.ono||'';
  var ln='<div class="om-l"><a href="'+TRACK_URL+'" target="_blank" rel="noopener"'+(no?' data-cp="'+esc(no)+'"'+(o.track?'':' data-cpk="訂單編號"'):'')+'>🔍 訂單查詢 ↗</a>'+(o.mail?'<a class="omq-2" href="'+esc(o.mail)+'" target="_blank" rel="noopener">✉ 原信 ↗</a>':omGmail(o)?'<a class="omq-2" href="'+esc(omGmail(o))+'" target="_blank" rel="noopener">✉ 在信箱找這筆 ↗</a>':'')+'</div>';
  return '<div class="om-det">'+tr+kv+ln+'</div>'}
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-cp]');if(!t)return;var v=t.dataset.cp;if(t.tagName==='BUTTON')e.stopPropagation();
  var kd=t.dataset.cpk||'單號',nt=t.dataset.cpk?'（還沒出貨，查詢頁要等交貨便單號）':'，貼到查詢頁';
  try{navigator.clipboard.writeText(v).then(function(){toast('已複製'+kd+' '+v+nt)},function(){toast(kd+' '+v+'（自己複製一下）')})}catch(x){toast(kd+' '+v)}},true);
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-oml]');if(!t)return;e.stopPropagation();
  var p=t.dataset.oml.split('|'),m=OM.filter(function(x){return x.id===p[0]})[0];if(!m)return;
  if(p[1]==='skip'){omSet(m,'skip');render();return}
  if(p[1]==='link'){var o=ORDERS[p[2]];if(!o)return;snap('連信 '+omBrand(m));omLink(o,m);omSet(m,'linked');render();toast('🔗 '+omBrand(m)+' 這筆訂單連上信件了');return}
  if(p[1]==='new'){snap('從信建訂單 '+omBrand(m));omNew(m);omSet(m,'linked');render();toast('📬 '+omBrand(m)+' 的訂單建好了');return}
},true);

/* 12/13 bind an order to its mail by hand: type the 賣貨便 order number, or pick one of the order mails nothing is linked to yet */
function omFree(){var used={};Object.keys(ORDERS).forEach(function(k){if(ORDERS[k].ono)used[ORDERS[k].ono]=1});
  return OM.filter(function(m){return m.kind==='order'&&m.ono&&!used[m.ono]&&m.st!=='skip'}).sort(function(a,b){return a.d<b.d?1:-1}).filter(function(m,i,a){return a.findIndex(function(x){return x.ono===m.ono})===i}).slice(0,6)}
function omBindHTML(o){var id=o.id,fr=omFree();
  return '<div class="oce-r sm om-bind"><span class="e" aria-hidden="true">🔗</span><input data-oid="'+id+'" data-ok="ono" value="'+esc(o.ono||'')+'" placeholder="訂單編號（CM 開頭）" aria-label="訂單編號" autocomplete="off" spellcheck="false">'+(o.ono?'<span class="om-chip">✉ 已連信</span>':'')+'</div>'+
    (o.ono||!fr.length?'':'<div class="om-pick"><span class="lb">或選這筆訂單的信</span>'+fr.map(function(m){var t=m.total?' · $'+m.total:'';return '<button type="button" class="om-pk" data-oml="'+m.id+'|link|'+id+'"><b>✉ '+esc(md(parseD(m.d)))+' '+esc(omBrand(m))+'</b><small>'+esc(m.ono)+t+'</small></button>'}).join('')+'</div>')}
/* typing the number: link the order mail with that number, and pick up its shipping / arrival mails */
document.addEventListener('change',function(e){var t=e.target;if(!t||!t.dataset||t.dataset.ok!=='ono')return;var o=ORDERS[t.dataset.oid];if(!o)return;
  o.ono=(t.value||'').trim().toUpperCase();var m=o.ono&&OM.filter(function(x){return x.kind==='order'&&x.ono===o.ono})[0];
  if(m){omLink(o,m);omSet(m,'linked');toast('🔗 '+omBrand(m)+' 這筆訂單連上信件了')}else{omDone=null;omApply();if(o.ono)toast(OM.some(function(x){return x.ono===o.ono})?'🔗 用這個編號接上出貨／到店通知了':'編號存好了，之後同編號的信會自動接上')}
  render()});
(function(){var st=document.createElement('style');st.textContent=
'.om-bind input{flex:1 1 auto;min-width:0;font-variant-numeric:tabular-nums}'+
'.om-pick{display:flex;flex-direction:column;gap:6px;padding:2px 0 4px}.om-pick .lb{font-size:12px;color:var(--muted)}'+
'.om-pk{display:flex;flex-direction:column;align-items:flex-start;gap:1px;min-height:44px;padding:7px 10px;border-radius:10px;border:1px solid var(--line);background:var(--sheet);color:var(--ink);text-align:left;cursor:pointer;font:inherit}'+
'.om-pk b{font-size:13px;font-weight:600;overflow-wrap:anywhere}.om-pk small{font-size:12px;color:var(--muted);font-variant-numeric:tabular-nums}.om-pk:hover{border-color:var(--em)}';
document.head.appendChild(st)})();

/* 12/16: she moved it back to 製作中 by hand: its arrival mails never move it again */
function omBack(k){omGroup(k).forEach(function(g){var o=ORDERS[g];if(!o)return;o.arrived=false;o.arrivedOn=null;OM.forEach(function(m){if(m.kind==='arrive'&&m.st!=='skip'&&o.ono&&m.ono===o.ono)omSet(m,'skip')})})}

/* 12/16: the orders shown as one card (併單 root + every order joined to it) */
function omGroup(id){if(typeof mgRoot!=='function')return [id];var r=mgRoot(id);return Object.keys(ORDERS).filter(function(k){return k===r||mgRoot(k)===r})}
