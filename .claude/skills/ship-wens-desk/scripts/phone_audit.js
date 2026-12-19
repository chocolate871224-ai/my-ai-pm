/* Wen's 工作台 phone audit. Paste into the page at 390px width (or run via javascript_tool) on EVERY page you changed.
   Returns JSON {page, width, issues:[...]}. ship_check.py --audit refuses any result with issues.
   Each rule is a bug that already reached her once: */
(async function(){
  var issues=[], W=innerWidth, seen={};
  function add(kind,el,extra){var t=(el&&(el.innerText||el.value||el.getAttribute&&el.getAttribute('aria-label'))||'').trim().replace(/\s+/g,' ').slice(0,30);
    var k=kind+'|'+t;if(seen[k])return;seen[k]=1;issues.push({kind:kind,text:t,extra:extra||''})}
  function vis(el){var s=getComputedStyle(el);if(s.visibility==='hidden'||s.display==='none'||+s.opacity===0)return false;var r=el.getBoundingClientRect();return r.width>0&&r.height>0}
  var leaves=function(){return Array.prototype.filter.call(document.querySelectorAll('button,a,input,textarea,select,label,p,span,li,h1,h2,h3,h4,td,img,svg,[role=button]'),function(el){
    if(!vis(el))return false;if(el.tagName==='SPAN'&&el.children.length)return false;return true})};
  // 1. bottom bars (nav, docks) may float over content (her design), but every page must reserve their space:
  //    at the end of every scroll area nothing may still sit under them
  var bars=Array.prototype.filter.call(document.querySelectorAll('body *'),function(el){var s=getComputedStyle(el),r=el.getBoundingClientRect();
    return s.position==='fixed'&&vis(el)&&r.height<160&&r.width>W*0.3&&r.top>innerHeight/2});
  var scrollers=[document.scrollingElement].concat(Array.prototype.filter.call(document.querySelectorAll('body *'),function(el){var s=getComputedStyle(el).overflowY;return (s==='auto'||s==='scroll')&&el.scrollHeight>el.clientHeight+4&&vis(el)}));
  for(var si=0;si<scrollers.length;si++){var sc=scrollers[si];sc.scrollTop=sc.scrollHeight;await new Promise(function(r){setTimeout(r,400)});
    bars.forEach(function(bar){if(!vis(bar))return;var br=bar.getBoundingClientRect();
      leaves().forEach(function(el){if(bar.contains(el)||el.contains(bar)||getComputedStyle(el).position==='fixed')return;var r=el.getBoundingClientRect();
        var ov=Math.min(r.bottom,br.bottom)-Math.max(r.top,br.top),oh=Math.min(r.right,br.right)-Math.max(r.left,br.left);
        if(ov>2&&oh>2){var top=document.elementFromPoint(Math.max(r.left,br.left)+oh/2,Math.max(r.top,br.top)+ov/2);
          if(top&&bar.contains(top))add('stuck_under_bottom_bar',el,String(bar.className||bar.tagName))}})});
    sc.scrollTop=0}
  // 2. the browser's own dropdown (big white list, ignores dark mode) is not allowed
  document.querySelectorAll('input[list]').forEach(function(el){if(vis(el))add('native_datalist',el,el.getAttribute('list'))});
  // 3. names that show a URL (shop names copied from order pages)
  var tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);while(tw.nextNode()){var n=tw.currentNode;
    if(/https?:\/\/|myship\./i.test(n.nodeValue)&&n.parentElement&&vis(n.parentElement)&&!n.parentElement.closest('a[href],input,textarea'))add('url_in_text',n.parentElement)}
  // 4. page wider than the phone / text squeezed into a vertical column
  if(document.documentElement.scrollWidth>W+1)add('horizontal_scroll',null,document.documentElement.scrollWidth+'>'+W);
  leaves().forEach(function(el){var r=el.getBoundingClientRect(),t=(el.innerText||'').trim();
    if(r.right<=0||r.left>=W)return; /* fully off-screen = closed drawer, fine */
    /* a row made to be swiped sideways (12/20 to-do filters on one line) is cut on purpose; its own box must still fit the page */
    for(var q=el.parentElement,sw=false;q&&q!==document.body;q=q.parentElement){if(/auto|scroll/.test(getComputedStyle(q).overflowX)&&q.scrollWidth>q.clientWidth+1){sw=q.getBoundingClientRect().right<=W+1;break}}
    if(!sw&&(r.right>W+1||r.left<-1))add('cut_off_edge',el);
    if(t.length>=2&&r.width<30&&r.height>2.5*parseFloat(getComputedStyle(el).lineHeight||20))add('squeezed_vertical',el)});
  // 5. tap targets too small on a phone
  document.querySelectorAll('button,a[href],[role=button],input[type=checkbox],input[type=radio]').forEach(function(el){if(!vis(el))return;var r=el.getBoundingClientRect();if(r.right<=0||r.left>=W)return;
    var grow=0;['::before','::after'].forEach(function(p){var ps=getComputedStyle(el,p);if(ps.content!=='none'&&ps.position==='absolute')grow=Math.max(grow,-parseFloat(ps.top)||0)}); /* invisible bigger hit area counts */
    if(r.width+2*grow<24||r.height+2*grow<24)add('tap_target_small',el,Math.round(r.width)+'x'+Math.round(r.height))});
  // 6. a tick drawn with ::after must stay inside its box (12/2: the bigger tap area also used ::after and threw the tick outside)
  document.querySelectorAll('.box.on,.hm-ck.on').forEach(function(el){if(!vis(el))return;var ps=getComputedStyle(el,'::after');
    if(ps.content!=='none'&&ps.position==='absolute')add('tick_outside_box',el,'::after is absolute: the tick will not sit in the box');
    var bg=getComputedStyle(el).backgroundColor;if(el.classList.contains('box')&&(bg==='transparent'||/rgba\(.*,\s*0\)$/.test(bg)))add('tick_invisible',el,'checked box has no fill: the dark tick disappears in dark mode')});
  var page=(location.hash||location.pathname).slice(0,40);
  return JSON.stringify({page:page,width:W,issues:issues});
})();
