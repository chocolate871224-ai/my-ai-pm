/* ===== v4: glass segmented toggles with a sliding raised thumb ===== */
var SEGPOS={};
function segKey(c){var b=c.querySelector('button');return (c.getAttribute('aria-label')||c.className)+'|'+(b?Object.keys(b.dataset).join(','):'')}
function segGlass(){
  document.querySelectorAll('.homeseg,.btabs,.mtabs').forEach(function(c){
    if(!c.offsetParent)return;c.classList.add('glass');
    var a=c.querySelector('[aria-pressed="true"],[aria-selected="true"]'),th=c.querySelector(':scope>.seg-thumb');
    if(!th){th=document.createElement('span');th.className='seg-thumb';th.setAttribute('aria-hidden','true');c.insertBefore(th,c.firstChild)}
    if(!a){th.style.opacity='0';return}
    var to={l:a.offsetLeft,t:a.offsetTop,w:a.offsetWidth,h:a.offsetHeight},k=segKey(c),from=SEGPOS[k];SEGPOS[k]=to;
    var put=function(p){th.style.transform='translate('+p.l+'px,'+p.t+'px)';th.style.width=p.w+'px';th.style.height=p.h+'px'};
    th.style.opacity='1';
    if(from&&!reduceMotion&&(from.l!==to.l||from.w!==to.w)){th.style.transition='none';put(from);void th.offsetWidth;th.style.transition='';put(to)}
    else{th.style.transition='none';put(to);void th.offsetWidth;th.style.transition=''}
  })}
var _r4=render;render=function(){_r4();segGlass()};
window.addEventListener('resize',function(){clearTimeout(segGlass.t);segGlass.t=setTimeout(segGlass,120)});
