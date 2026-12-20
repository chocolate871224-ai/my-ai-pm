/* ===== 12/20 one format on every page (approved mockup 12/19): runs after every drawing of a page ===== */
var UX={todo:false,reading:false,live:{}};
var uxPlus='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4v12M4 10h12"/></svg>',uxPen='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 16l.8-3.4L13 4.4a1.5 1.5 0 0 1 2.1 0l.5.5a1.5 1.5 0 0 1 0 2.1L7.4 15.2z"/></svg>';
function uxBtn(b,label,icon){b.className='ux-add';b.innerHTML=icon||uxPlus;b.setAttribute('aria-label',label);b.title=label;return b}
function uxSq(b,label,ch){if(!b||b.dataset.ux)return;b.dataset.ux=1;b.classList.add('ux-sq');b.textContent=ch||'＋';b.setAttribute('aria-label',label);b.title=label}
function uxApply(){
  var pg=current(),ph=page.querySelector('.ph'),head=ph&&ph.querySelector('.head'),q=function(s){return page.querySelector(s)};
  var hi=q('.hm-hello');if(hi&&!hi.dataset.ux){hi.dataset.ux=1;hi.classList.add('ph');hi.querySelector('h1').insertAdjacentHTML('afterbegin','<span class="emo" aria-hidden="true">🏠</span>')}
  if(head&&!head.dataset.ux){head.dataset.ux=1;
    var mk=function(label,attr,icon){var b=document.createElement('button');b.type='button';uxBtn(b,label,icon);if(attr)b.setAttribute(attr[0],attr[1]);head.appendChild(b);return b};
    if(pg==='todo'){var tt=head.querySelector('.btabs');if(isPhone()&&tt)head.appendChild(tt);if(tTab!=='mail')mk('新增待辦',['data-uxopen','todo'])}
    else if(pg==='reading')mk('新增主題',['data-uxopen','reading']);
    else if(pg==='projects'){var nb=head.querySelector('[data-pjnew]');if(nb){uxBtn(nb,'新增專案');head.appendChild(nb)}else mk('建立專案',['data-pcnew',''])}
    else{var b=head.querySelector('.btn.primary'),lab={calendar:'新增行程',worklog:'寫今天',bread:'進貨單'}[pg];
      if(b&&lab){uxBtn(b,lab,pg==='worklog'?uxPen:0);head.appendChild(b)}}
    }
  if(q('.pc-new'))q('.pc-new').style.display='none';
  ['todo','reading'].forEach(function(k){if(pg===k){page.classList.toggle('ux-form-shut',!UX[k]);var b=q('[data-uxopen]');if(b)b.setAttribute('aria-expanded',!!UX[k])}});if(pg!=='todo'&&pg!=='reading')page.classList.remove('ux-form-shut');
  uxSq(q('[data-tadd]'),'加入待辦');uxSq(q('[data-rtnewb]'),'新增主題');
  page.querySelectorAll('.fz-add,.fz-a').forEach(function(b){if(b.tagName==='BUTTON')uxSq(b,'加入冷凍庫');});
  page.querySelectorAll('.sg-add').forEach(function(b){if(!b.dataset.ux){b.dataset.ux=1;b.textContent='＋';b.setAttribute('aria-label','新分類');b.title='新分類'}});
  page.querySelectorAll('.tgrp h3').forEach(function(h){if(h.firstChild&&/^有空再做/.test(h.firstChild.textContent))h.firstChild.textContent='還沒排時間'});
  /* one switch format */
  var n=0;page.querySelectorAll('.calv,.tdm,.gseg').forEach(function(c){if(!c.classList.contains('homeseg')&&c.querySelector('[aria-pressed]')){c.classList.add('homeseg');n++}});
  page.querySelectorAll('.pc-tabs,.pc-stage').forEach(function(c){if(c.classList.contains('uni'))return;c.classList.add('homeseg','uni');n++;c.querySelectorAll('button').forEach(function(b){[].forEach.call(b.childNodes,function(x){if(x.nodeType===3)x.textContent=x.textContent.replace(/^# /,'')})})});
  if(n)segGlass();
  page.querySelectorAll('p,.note,.card').forEach(function(x){if(x.childElementCount===0&&/🌙 寫今天/.test(x.textContent))x.textContent=x.textContent.replace('「🌙 寫今天」',' ✏️ ')});
  /* the same reminder twice → one line */
  var R={};page.querySelectorAll('.hm-rem .hm-ri').forEach(function(r){var s=r.querySelector('.hm-rt>span'),k=s&&s.textContent;if(!k)return;
    if(!R[k]){R[k]={row:r,all:[r]};return}R[k].all.push(r)});
  for(var k in R){var g=R[k];if(g.all.length<2)continue;var box=g.row.querySelector('.hm-rt');box.querySelector('span').textContent=g.all.length+' 筆'+k;
    g.all.forEach(function(r){var sm=r.querySelector('.hm-rt>small'),go=r.querySelector('.hm-go'),p=document.createElement('div');p.className='ux-par';if(sm)p.appendChild(sm);if(go)p.appendChild(go);box.appendChild(p);if(r!==g.row)r.remove()})}
  /* tickets: empty days fold on the phone */
  if(pg==='live'&&!q('.ux-none')){var run=[],W='日一二三四五六';var end=function(){if(!run.length)return;var a=run[0],z=run[run.length-1],id=a.querySelector('b').textContent+'-'+lvWk.getDate(),txt=function(d){return d.querySelector('small').textContent+' '+d.querySelector('b').textContent};
      var b=document.createElement('button');b.type='button';b.className='ux-none';b.dataset.uxday=id;var open=!!UX.live[id];b.setAttribute('aria-expanded',open);b.innerHTML='<span><b>'+txt(a)+(a!==z?' – '+txt(z):'')+'</b>　沒有場次</span><i aria-hidden="true">›</i>';a.before(b);b._days=run;run.forEach(function(d){d.classList.toggle('ux-shut',!open)});run=[]};
    page.querySelectorAll('.wk>.wkd').forEach(function(d){if(d.querySelector('.wnone'))run.push(d);else end()});end()}
}
var _uxR=render;render=function(){_uxR.apply(this,arguments);uxApply();uxIcons();segGlass()};
/* her rule: add / save / cancel are icons everywhere, in every form and sheet */
var UXW={'取消':'✕','晚點':'✕','不刪':'✕','存':'✓','儲存':'✓','好':'✓','加入':'＋','新增':'＋','＋ 再加一顆':'＋','＋ 補一筆':'＋','＋ 新主題':'＋','＋ 加入待辦':'＋','＋加入':'＋'};
function uxIcons(){document.querySelectorAll('button').forEach(function(b){var t=b.textContent.trim(),i=UXW[t];if(!i)return;
  if(i==='＋'&&[].some.call(b.parentNode.children,function(x){return /^(取消|✕)$/.test(x.textContent.trim())}))i='✓';if(i==='✕')b.dataset.uxno=1;b.textContent=i;b.setAttribute('aria-label',t.replace('＋ ',''));b.title=t.replace('＋ ','');b.classList.add('ux-ic')});
  page.querySelectorAll('.pj-empty,.note').forEach(function(x){if(x.childElementCount===0&&/「＋ 新增專案」/.test(x.textContent))x.textContent=x.textContent.replace('「＋ 新增專案」','右上的 ＋ ')})}
new MutationObserver(uxIcons).observe(document.body,{childList:true,subtree:true});
new MutationObserver(function(){if(page.querySelector('.ph .head:not([data-ux])')||page.querySelector('.pc-stage:not(.uni)'))uxApply()}).observe(page,{childList:true,subtree:true});
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-uxopen],[data-uxday]');if(!t)return;
  if(t.dataset.uxopen){var k=t.dataset.uxopen;UX[k]=!UX[k];uxApply();if(UX[k]){segGlass();var i=page.querySelector(k==='todo'?'[data-tnew]':'[data-rtnew]');if(i)i.focus()}}
  else if(t.dataset.uxday){var id=t.dataset.uxday;UX.live[id]=!UX.live[id];t.setAttribute('aria-expanded',UX.live[id]);t._days.forEach(function(d){d.classList.toggle('ux-shut',!UX.live[id])})}});
/* names + bagel icon */
(function(){var s=document.getElementById('i-bread');if(s)s.innerHTML='<circle cx="10" cy="10" r="7"/><circle cx="10" cy="10" r="2.3"/><path d="M10 5.1v.9M14 7.4l-.8.5M6 7.4l.8.5M6.2 13l.8-.5M13.8 13l-.8-.5"/>';
  var N={todo:'待辦',calendar:'日曆',today:'今天',worklog:'日記',bread:'貝果'};document.querySelectorAll('.tabbar a').forEach(function(a){a.insertAdjacentHTML('beforeend','<span>'+N[a.dataset.p]+'</span>')})})();

/* ===== 白天／夜晚 is one choice for both devices: it rides in the projects settings row (_pj:_flows → ui), newest choice wins ===== */
function uxThAt(){try{return +localStorage.getItem('wd_theme_at')||0}catch(e){return 0}}
function uxThKeep(at){try{localStorage.setItem('wd_theme_at',String(at))}catch(e){}}
function uxThOwn(){try{var t=localStorage.getItem('wd_theme');return t==='light'||t==='dark'?t:''}catch(e){return ''}}
function uxThRow(rows){var ui=null;(rows||[]).forEach(function(r){if(r.id==='_pj:_flows')try{ui=JSON.parse(r.note||'null').ui}catch(e){}});return ui&&/^(light|dark)$/.test(ui.theme)?ui:null}
function uxThPush(){var t=uxThOwn();if(!t||deskSt!=='ok'||!pjDeskRows||rdOld)return;   /* only after the sheet's own rows are in, never from an old copy */
  if(!pjSt)pjLoad();if(pjSt!=='desk'||!PJ.flows)return;PJ.flows.ui=Object.assign({},PJ.flows.ui,{theme:t,at:uxThAt()});pjSave()}
function uxThSync(rows){var ui=uxThRow(rows),at=uxThAt(),own=uxThOwn();
  if(ui&&+ui.at>at){uxThKeep(ui.at);if(ui.theme!==themeNow()||own!==ui.theme)themeSet.now(ui.theme);return}
  if(own&&!at){at=Date.now();uxThKeep(at)}                       /* a choice made before 12/20 becomes the shared one */
  if(own&&(!ui||at>+ui.at))setTimeout(uxThPush,0)}
var _uxPjD=pjFromDesk;pjFromDesk=function(rows){_uxPjD.apply(this,arguments);uxThSync(rows);uxMeSync()};
/* name card (name + photo): same row, newest save wins. Before anyone saves again, the first card that has a photo becomes the shared one */
function uxMeRow(){var m=null;(pjDeskRows||[]).forEach(function(r){if(r.id==='_pj:_flows')try{m=JSON.parse(r.note||'null').ui.me}catch(e){}});return m&&m.at?m:null}
function uxMePush(){var m=meShared();if(!m||deskSt!=='ok'||!pjDeskRows||rdOld)return;
  if(!pjSt)pjLoad();if(pjSt!=='desk'||!PJ.flows)return;PJ.flows.ui=Object.assign({},PJ.flows.ui,{me:m});pjSave()}
function uxMeSync(){if(deskSt!=='ok'||!pjDeskRows)return;var sh=uxMeRow(),loc=meShared(),rank;
  if(!loc){if(!meGot&&!(sh&&sh.at>=1))return;rank=ME.photo?1:ME.name?.5:0;if(rank>(sh?sh.at:0)){loc={name:ME.name,photo:ME.photo,at:rank};meShareSet(loc)}}
  if(sh&&(!loc||sh.at>loc.at)){var was=ME.name;meShareSet(sh);ME=meUse(ME);meKeep();meShow();if(was!==ME.name&&current()==='today')render();return}
  if(loc&&(!sh||loc.at>sh.at))setTimeout(uxMePush,0)}
var _uxTh=themeSet,_uxThNow=themeSet.now;themeSet=function(t){_uxTh(t);try{localStorage.setItem('wd_theme',t)}catch(e){}uxThKeep(Date.now());uxThPush()};themeSet.now=_uxThNow;
/* ===== opening the page: last loaded calendar shows at once, the fresh copy replaces it (to-dos, diary, bagels, projects already do this) ===== */
(function(){if(!hasGas())return;var k=TODAY.getFullYear()+'-'+(TODAY.getMonth()+1),c=null;try{c=JSON.parse(localStorage.getItem('wd_cal')||'null')}catch(e){}
  if(!c||c.k!==k||!c.r||!c.r.events)return;calLoadYM(TODAY.getFullYear(),TODAY.getMonth()+1);calCache[k]=c.r})();
