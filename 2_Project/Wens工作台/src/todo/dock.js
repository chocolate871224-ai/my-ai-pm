/* ---------- 12/3 (later) she wants only the sliding, no growing: MAG=1, and while sliding the dark circle moves under the finger.
   12/3 phone tab bar: press and slide = icons grow a little (Mac dock feel), name shows above (approved 12/3, mockup QSY6zqAuZhhoFgyCKNXtHD, 1.3×) ----------
   Same floating pill, same icons, same sliding dark circle. A plain tap works exactly as before.
   While a finger (or mouse) is on the bar, each icon's size follows a bell curve around it; icons grow upward
   and push their neighbours. Letting go after a slide opens the page under the finger. */
(function(){var nav=document.querySelector('.tabbar');if(!nav)return;
  var SIZE=40,MAG=1,DIST=60,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var as=[].slice.call(nav.querySelectorAll('a[data-p]')),st=as.map(function(){return {x:SIZE,v:0}}),th=nav.querySelector('.thumb');
  var tip=document.createElement('span');tip.className='dk-tip';tip.setAttribute('aria-hidden','true');nav.appendChild(tip);
  var px=Infinity,down=false,moved=false,sx=0,near=-1,run=false,skipClick=0,tv={x:0,y:0,s:SIZE,vx:0,vy:0,vs:0},tvOn=false;
  function want(i){if(px===Infinity)return SIZE;var r=as[i].getBoundingClientRect(),d=Math.abs(px-(r.left+r.width/2));return SIZE*((MAG-1)*Math.exp(-d*d/(2*DIST*DIST))+1)}
  function frame(){var busy=false,nr=nav.getBoundingClientRect();
    as.forEach(function(a,i){var t=want(i),s=st[i];if(reduce){s.x=t;s.v=0}else{s.v=(s.v+(t-s.x)*0.28)*0.62;s.x+=s.v}
      if(Math.abs(t-s.x)>0.3||Math.abs(s.v)>0.3)busy=true;else s.x=t;a.style.width=a.style.height=s.x+'px'});
    // dark circle follows the current page's icon while sizes change
    var ca=(down&&moved&&near>=0)?as[near]:nav.querySelector('a[aria-current="page"]');
    if(th&&ca){var ar=ca.getBoundingClientRect(),x=ar.left-nr.left-4,y=ar.top-nr.top-4,s=ar.width;
      if(!tvOn){var tr=th.getBoundingClientRect();tv={x:tr.left-nr.left-4,y:tr.top-nr.top-4,s:tr.width,vx:0,vy:0,vs:0};tvOn=true}
      if(reduce){tv.x=x;tv.y=y;tv.s=s}else{tv.vx=(tv.vx+(x-tv.x)*0.24)*0.6;tv.x+=tv.vx;tv.vy=(tv.vy+(y-tv.y)*0.28)*0.62;tv.y+=tv.vy;tv.vs=(tv.vs+(s-tv.s)*0.28)*0.62;tv.s+=tv.vs}
      if(Math.abs(x-tv.x)>0.3||Math.abs(s-tv.s)>0.3)busy=true;
      th.style.transform='translate('+tv.x+'px,'+tv.y+'px)';th.style.width=th.style.height=tv.s+'px';th.style.borderRadius='50%'}
    near=-1;if(px!==Infinity&&px>=nr.left-12&&px<=nr.right+12){var best=1e9;as.forEach(function(a,i){var r=a.getBoundingClientRect(),d=Math.abs(px-(r.left+r.width/2));if(d<best){best=d;near=i}})}
    if(near>=0){var r=as[near].getBoundingClientRect();tip.textContent=as[near].getAttribute('aria-label');tip.style.left=(r.left-nr.left+r.width/2)+'px';tip.style.bottom=(nr.bottom-r.top+8)+'px';tip.classList.add('show');busy=true}
    else tip.classList.remove('show');
    if(busy||px!==Infinity){requestAnimationFrame(frame);return}
    // settled: hand the circle back to the normal tab code
    run=false;tvOn=false;nav.classList.remove('dk');as.forEach(function(a){a.style.width=a.style.height=''});
    if(th){th.style.width=th.style.height=th.style.borderRadius='';nav.classList.add('still');tabThumb(current())}}
  function start(){if(run)return;run=true;nav.classList.add('dk');requestAnimationFrame(frame)}
  nav.addEventListener('pointerdown',function(e){down=true;moved=false;sx=e.clientX;px=e.clientX;start()});
  nav.addEventListener('pointermove',function(e){if(!down&&e.pointerType!=='mouse')return;px=e.clientX;if(down&&!moved&&Math.abs(e.clientX-sx)>8){moved=true;try{nav.setPointerCapture(e.pointerId)}catch(_){}}start()});
  function end(e,cancel){if(!down)return;down=false;var to=near;if(e.pointerType!=='mouse'||cancel)px=Infinity;
    if(!cancel&&moved&&to>=0){skipClick=Date.now();var p=as[to].dataset.p;if(p!==current())go(p)}}
  nav.addEventListener('pointerup',function(e){end(e,false)});
  nav.addEventListener('pointercancel',function(e){end(e,true)});
  nav.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'&&!down)px=Infinity});
  // a slide already opened the page; don't let the click that follows open the page where the finger started
  addEventListener('click',function(e){if(Date.now()-skipClick<500&&nav.contains(e.target)){e.preventDefault();e.stopPropagation()}},true);
})();
