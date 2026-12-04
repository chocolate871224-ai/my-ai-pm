/* ---------- 12/5 Sliding Nav Highlight (her spec): the dark capsule slides to the item under the mouse / finger and fits its width,
   that item's icon flips to the contrast colour, and when the pointer leaves the bar the capsule goes back to the current page.
   0.4s cubic-bezier(.2,.9,.3,1.1) (a touch of overshoot), driven by CSS transitions — no per-frame JS (the old rAF spring felt laggy).
   Positions are read from offsetLeft / offsetWidth, never hard-coded. Phone: press and slide, letting go opens the page under the finger;
   a plain tap works as before. The name still shows above the item while sliding (12/3, approved). ---------- */
(function(){var nav=document.querySelector('.tabbar');if(!nav)return;
  var as=[].slice.call(nav.querySelectorAll('a[data-p]')),th=nav.querySelector('.thumb');if(!th||!as.length)return;
  var tip=document.createElement('span');tip.className='dk-tip';tip.setAttribute('aria-hidden','true');nav.appendChild(tip);
  var hot=null,down=false,moved=false,sx=0,rects=null,skipClick=0;
  function place(a){if(!a){th.style.opacity='0';return}th.style.opacity='1';
    th.style.transform='translateX('+(a.offsetLeft-th.offsetLeft)+'px)';th.style.width=a.offsetWidth+'px'}
  function cur(){return nav.querySelector('a[aria-current="page"]')}
  function showTip(a){if(!a){tip.classList.remove('show');return}tip.textContent=a.getAttribute('aria-label')||'';
    tip.style.left=(a.offsetLeft+a.offsetWidth/2)+'px';tip.classList.add('show')}
  function setHot(a){if(a===hot)return;if(hot)hot.classList.remove('ns-hot');hot=a;
    if(a){a.classList.add('ns-hot');nav.classList.add('ns-on');place(a)}else{nav.classList.remove('ns-on');place(cur())}showTip(a)}
  function nearest(x){if(!rects)rects=as.map(function(a){var r=a.getBoundingClientRect();return r.left+r.width/2});
    var best=1e9,k=-1;rects.forEach(function(c,i){var d=Math.abs(x-c);if(d<best){best=d;k=i}});return as[k]}
  // mouse: follow the item the pointer enters, go back when it leaves the whole bar
  as.forEach(function(a){a.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'&&!down)setHot(a)})});
  nav.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'&&!down)setHot(null)});
  // finger: press, slide, let go
  nav.addEventListener('pointerdown',function(e){if(e.pointerType==='mouse')return;down=true;moved=false;sx=e.clientX;rects=null;setHot(nearest(e.clientX))});
  nav.addEventListener('pointermove',function(e){if(!down)return;if(!moved&&Math.abs(e.clientX-sx)>8){moved=true;try{nav.setPointerCapture(e.pointerId)}catch(_){}}
    if(moved)setHot(nearest(e.clientX))});
  function end(cancel){if(!down)return;down=false;var to=hot;
    if(!cancel&&moved&&to){skipClick=Date.now();var p=to.dataset.p;if(p!==current())go(p)}
    setHot(null)}
  nav.addEventListener('pointerup',function(){end(false)});
  nav.addEventListener('pointercancel',function(){end(true)});
  // a slide already opened the page; don't let the click that follows open the page where the finger started
  addEventListener('click',function(e){if(Date.now()-skipClick<500&&nav.contains(e.target)){e.preventDefault();e.stopPropagation()}},true);
  addEventListener('resize',function(){rects=null;if(!hot)place(cur())});
})();
