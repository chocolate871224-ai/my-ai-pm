/* ---------- 12/4 待閱讀「＋ 貼上訊息」 (mockup 5sdtSuxB7ZmrW8o6GunTzc, approved 12/4: 「好 我覺得你示意呈現設計的很好看」) ----------
   She saves messages, not bare links: a few lines of text + one or more links (+ a signature, + 「連結一週後失效」).
   - pasting a message (or tapping ＋ with nothing typed) opens a sheet: the message, every link found (title taken from the
     line before it, editable, untick to skip), 誰給的 (the signature), 期限 (from 「一週後失效」 etc.), 主題; 「放進 N 篇」
   - a bare link still goes in straight away, as before
   - the whole message is kept as each link's 筆記; 誰給的／期限 ride on the first lines of the 筆記 (〔誰給的〕…／〔期限〕yyyy-mm-dd)
     because the 待閱讀 tab has no columns for them (no Code.gs paste needed); the page hides those lines and shows tags
   - list rows show 「心如」 and 「⏰ 12/11 前・還有 7 天」; the 今天 page lists links that expire within 3 days first */
var RP_URL=/https?:\/\/[^\s<>"'）)」』\]]+/g,rpEl=null,rp=null;
function rpUrls(s){var m=String(s||'').match(RP_URL)||[],seen={},out=[];m.forEach(function(u){u=u.replace(/[.,，。、!！?？:：;；~～]+$/,'');if(!seen[u]){seen[u]=1;out.push(u)}});return out}
/* 〔誰給的〕／〔期限〕 lines at the top of the 筆記 */
function rtMeta(r){var from='',due='',lines=String(r&&r.note||'').split('\n'),i=0;
  for(;i<lines.length&&i<3;i++){var m=/^〔(誰給的|期限)〕(.*)$/.exec(lines[i]);if(!m)break;if(m[1]==='誰給的')from=m[2].trim();else if(/^\d{4}-\d{2}-\d{2}$/.test(m[2].trim()))due=m[2].trim()}
  return {from:from,due:due,body:lines.slice(i).join('\n').replace(/^\n+/,'')}}
function rtNote(from,due,body){var h=[];if(from)h.push('〔誰給的〕'+from);if(due)h.push('〔期限〕'+due);body=String(body||'').trim();return h.join('\n')+(h.length&&body?'\n':'')+body}
function rpDays(iso){var p=String(iso||'').split('-');if(p.length!==3)return null;var d=new Date(+p[0],+p[1]-1,+p[2]),t=new Date(TODAY.getFullYear(),TODAY.getMonth(),TODAY.getDate());return Math.round((d-t)/864e5)}
function rpAdd(n){var t=new Date(TODAY.getFullYear(),TODAY.getMonth(),TODAY.getDate()+n);return isoD(t)}
function rpDueTxt(due){var n=rpDays(due);if(n==null)return '';return n<0?'⏰ 已過期（'+rtD(due)+'）':n===0?'⏰ 今天到期':'⏰ '+rtD(due)+' 前・還有 '+n+' 天'}
/* a link's title: the text right before it, or the closest line above that says 在這／這裡／如下／打包 */
var RP_NUMS={'一':1,'二':2,'兩':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9,'十':10};
function rpTitle(s){s=String(s||'').replace(RP_URL,'').trim();
  s=s.replace(/^\s*(\d{1,2}|[①-⑳])[.、)）]\s*/,'');
  for(var k=0;k<2;k++)s=s.replace(/^(嗨+|哈囉|哈摟|你好|您好|hi|hello|hey)[\s～~！!，,。.]*/i,'');
  s=s.split(/[，,。！!？?：:（(～~]/)[0].trim();
  var c=/(檔案|如果|的話|可以到|可以)/.exec(s);if(c&&c.index>=4)s=s.slice(0,c.index);
  s=s.replace(/(都)?(在這邊|在這裡|在這兒|在這|如下|在下面)$/,'').replace(/[的\s]+$/,'').trim();
  return s.length>=2?s.slice(0,30):''}
function rpGuess(lines,li,url){var line=lines[li]||'',at=line.indexOf(url),pre=line.slice(0,at),pu=pre.match(RP_URL);if(pu){var lu=pu[pu.length-1];pre=pre.slice(pre.lastIndexOf(lu)+lu.length)}var t=rpTitle(pre);if(t||(pu&&pre.trim()))return t||rGuessTitle(url);
  var near='';for(var j=li-1;j>=0;j--){var L=lines[j].trim();if(!L)continue;if(rpUrls(L).length)break;
    if(!near)near=L;if(/在這|這邊|這裡|如下|打包/.test(L)){t=rpTitle(L);if(t)return t}}
  return rpTitle(near)||rGuessTitle(url)}
function rpFrom(lines,last){var out=[];for(var j=lines.length-1;j>last&&out.length<2;j--){var L=lines[j].trim();if(!L)continue;
    if(L.length>30||/[。！!？?～~，,]/.test(L)||/^(謝謝|感謝|掰掰|拜拜|bye|thanks?|thx|祝|加油)/i.test(L)||rpUrls(L).length)break;out.unshift(L)}
  return out.join(' · ')}
function rpDue(text){var s=String(text||''),m=/(\d{1,3}|[一二兩三四五六七八九十]{1,2})\s*(天|日|週|周|星期|禮拜|個月|月)\s*(?:後|內|之後|之內)?\s*(?:就|會)?\s*(?:失效|過期|到期|刪除|移除|關閉|下架|有效)/.exec(s);
  if(m){var n=/^\d+$/.test(m[1])?+m[1]:(m[1]==='十'?10:m[1].length===2&&m[1][0]==='十'?10+RP_NUMS[m[1][1]]:RP_NUMS[m[1]]||1),u=m[2];
    return rpAdd(n*(/週|周|星期|禮拜/.test(u)?7:/月/.test(u)?30:1))}
  m=/(\d{1,2})\s*[\/月]\s*(\d{1,2})\s*日?\s*(?:前|之前|以前)?.{0,6}(?:失效|過期|到期|下載|有效)/.exec(s);
  if(m){var d=new Date(TODAY.getFullYear(),+m[1]-1,+m[2]);if(d<new Date(TODAY.getTime()-60*864e5))d.setFullYear(d.getFullYear()+1);return isoD(d)}
  return ''}
function rpParse(raw){var text=String(raw||'').replace(/\r/g,''),lines=text.split('\n'),urls=rpUrls(text),last=-1,links=[];
  urls.forEach(function(u){for(var i=0;i<lines.length;i++)if(lines[i].indexOf(u)>=0){if(i>last)last=i;var ex=RD.filter(function(r){return r.url===u&&!r.read})[0],fix=!!ex&&rPlaceholder(ex);links.push({url:u,t:rpGuess(lines,i,u),on:!ex||fix,dup:!!ex&&!fix,fix:fix});return}});
  return {links:links,from:last>=0?rpFrom(lines,last):'',due:rpDue(text)}}
/* ---- the sheet ---- */
function rpOpen(topic,raw){rp={topic:topic||rNewCat||rtTopics()[0]||'其他',raw:raw||'',links:[],from:'',due:'',dueOn:true,dueEdit:false};rpRead();rpDraw();
  var s=rpEl&&rpEl.querySelector(raw?'.rt-sh':'[data-rpraw]');if(s)s.focus()}
function rpRead(){var p=rpParse(rp.raw);rp.links=p.links;rp.from=p.from;rp.due=p.due;rp.dueOn=!!p.due;rp.dueEdit=false}
function rpClose(){rp=null;if(rpEl){rpEl.hidden=true;rpEl.innerHTML=''}document.documentElement.classList.remove('dx-lock')}
function rpOn(){return rp?rp.links.filter(function(l){return l.on}):[]}
function rpDraw(){if(!rp)return;if(!rpEl){rpEl=document.createElement('div');rpEl.className='dx-wrap rt-wrap rp-wrap';document.body.appendChild(rpEl)}
  var keep=rpEl.querySelector('.dx-b'),st=keep?keep.scrollTop:0,n=rpOn().length,h='';
  h+='<div class="dx-scrim" data-rpx></div><section class="dx-sh rt-sh rp-sh" tabindex="-1" role="dialog" aria-modal="true" aria-label="貼上訊息">'+
    '<div class="dx-grab" aria-hidden="true"></div><header class="dx-h rt-h"><span class="rt-eb">'+esc(rp.topic)+'</span><span class="rt-ht">貼上訊息</span>'+
    '<button type="button" class="dx-x" data-rpx aria-label="關閉">✕</button></header><div class="dx-b">';
  h+='<label class="dx-lbl" for="rp-raw">'+(rp.raw?'妳貼的訊息':'把整段訊息貼在這裡')+'</label><textarea id="rp-raw" class="rp-raw" data-rpraw rows="'+(rp.raw?4:6)+'" placeholder="文字和網址一起貼進來就好，網址幾個都可以">'+esc(rp.raw)+'</textarea>';
  if(rp.raw){
    h+='<div class="rp-found">找到的連結 <span class="rp-n">'+(rp.links.length?rp.links.length+' 個'+(rp.links.length>1?' → '+n+' 篇':''):'0 個')+'</span></div>';
    if(!rp.links.length)h+='<p class="rp-none">這段訊息裡沒有網址（要 http 開頭）。</p>';
    h+=rp.links.map(function(l,i){var site=rSite(l.url);return '<div class="rp-lk'+(l.on?'':' off')+'"><button type="button" class="box'+(l.on?' on':'')+'" data-rpon="'+i+'" aria-pressed="'+l.on+'" aria-label="'+(l.on?'不要這個連結':'要這個連結')+'"></button>'+
      '<input id="rp-t'+i+'" class="rp-ti" data-rpt="'+i+'" value="'+esc(l.t)+'" aria-label="第 '+(i+1)+' 個連結的標題" enterkeyhint="done" autocomplete="off">'+
      '<span class="rp-site">'+rIco(site)+'<span>'+esc(l.url.replace(/^https?:\/\/(www\.)?/i,''))+'</span>'+(l.dup?'<b class="rp-dup">已經在清單裡</b>':l.fix?'<b class="rp-fix">已在清單裡・補上標題</b>':'')+'</span></div>'}).join('');
    h+='<label class="dx-lbl" for="rp-from">誰給的</label><input id="rp-from" class="rt-in" data-rpfrom value="'+esc(rp.from)+'" placeholder="例如：心如（可以空著）" autocomplete="off" enterkeyhint="done">';
    h+='<div class="dx-lbl">期限</div><div class="rt-chips rp-due">'+
      (rp.dueOn&&rp.due?'<span class="rt-chip rp-warn">'+esc(rpDueTxt(rp.due))+'</span>':'')+
      (rp.dueEdit||(!rp.due&&rp.dueOn)?'<input id="rp-date" type="date" class="rp-date" data-rpdate value="'+esc(rp.due)+'" aria-label="期限日期">':'<button type="button" class="rt-chip" data-rpdedit>'+(rp.due&&rp.dueOn?'改日期':'＋ 設期限')+'</button>')+
      (rp.due&&rp.dueOn?'<button type="button" class="rt-chip" data-rpdoff>不用期限</button>':'')+'</div>';
    h+='<div class="dx-lbl">放進主題</div><div class="rt-chips" role="group" aria-label="放進主題">'+rtTopics().map(function(t){return '<button type="button" class="rt-chip" data-rptopic="'+esc(t)+'" aria-pressed="'+(t===rp.topic)+'">'+esc(t)+'</button>'}).join('')+'</div>';
  }
  h+='</div><footer class="dx-f"><button type="button" class="btn" data-rpx>取消</button><span class="sp"></span><button type="button" class="btn primary" data-rpsave'+(n?'':' disabled')+'>'+(n>1?'放進 '+n+' 篇':'放進待閱讀')+'</button></footer></section>';
  rpEl.innerHTML=h;rpEl.hidden=false;document.documentElement.classList.add('dx-lock');var b=rpEl.querySelector('.dx-b');if(b)b.scrollTop=st}
function rpSave(){var on=rpOn();if(!on.length)return;var day=isoD(TODAY),k=rp.topic,due=rp.dueOn?rp.due:'',from=rp.from.trim(),note=rtNote(from,due,rp.raw),made=[];
  var fixed=0;on.forEach(function(l,i){var ex=RD.filter(function(r){return r.url===l.url&&!r.read})[0];
    if(ex){if(!rPlaceholder(ex))return;var m0=rtMeta(ex);ex.t=(l.t||'').trim()||ex.t;ex.note=rtNote(from||m0.from,due||m0.due,m0.body||rp.raw);fixed++;return}var g=rGuessTitle(l.url);
    var r={id:'r'+Date.now().toString(36)+i,t:(l.t||'').trim()||g,url:l.url,site:rSite(l.url),cat:k,note:note,added:day,read:'',desc:'',_g:g};RD.unshift(r);made.push(r)});
  rpClose();if(!made.length&&!fixed){toast('這些連結都已經在清單裡了',false);return}
  rtTidy();if(made.length)rNewCat=k;made.forEach(rPeek);deskSave();render();
  toast('🔖 '+(made.length?made.length+' 篇放進「'+k+'」':'')+(made.length&&fixed?'，':'')+(fixed?fixed+' 篇補上標題':'')+(due?'，'+rtD(due)+' 前要看':''),false)}
document.addEventListener('click',function(e){if(!rpEl||!rpEl.contains(e.target)||!rp)return;
  var t=e.target.closest('[data-rpx],[data-rpon],[data-rptopic],[data-rpdedit],[data-rpdoff],[data-rpsave]');if(!t)return;var d=t.dataset;
  if(d.rpx!==undefined){rpClose();return}
  if(d.rpon){var l=rp.links[+d.rpon];l.on=!l.on;rpDraw();return}
  if(d.rptopic){rp.topic=d.rptopic;rpDraw();return}
  if(d.rpdedit!==undefined){rp.dueEdit=true;rp.dueOn=true;rpDraw();var i=rpEl.querySelector('[data-rpdate]');if(i)i.focus();return}
  if(d.rpdoff!==undefined){rp.dueOn=false;rp.dueEdit=false;rpDraw();return}
  if(d.rpsave!==undefined)rpSave()});
document.addEventListener('input',function(e){if(!rpEl||!rpEl.contains(e.target)||!rp)return;var d=e.target.dataset;
  if(d.rpraw!==undefined){if(e.isComposing)return;var was=!!rp.raw,key=rpKey();rp.raw=e.target.value;rpRead();if(!was||!rp.raw){rpDraw();var a=rpEl.querySelector('[data-rpraw]');if(a){a.focus();a.selectionStart=a.selectionEnd=a.value.length}}else if(rpKey()!==key)rpDrawKeep(e.target);return}
  if(d.rpt){rp.links[+d.rpt].t=e.target.value;return}
  if(d.rpfrom!==undefined){rp.from=e.target.value;return}
  if(d.rpdate!==undefined){rp.due=e.target.value;rp.dueOn=!!e.target.value}});
document.addEventListener('change',function(e){if(rpEl&&rpEl.contains(e.target)&&rp&&e.target.dataset.rpdate!==undefined){rp.due=e.target.value;rp.dueOn=!!rp.due;rp.dueEdit=false;rpDraw()}});
/* re-parse while she edits the message; redraw only when the links / 誰給的 / 期限 found change, keeping the cursor in the box */
function rpKey(){return rp?rp.links.map(function(l){return l.url}).join(" ")+"|"+rp.from+"|"+rp.due:""}
function rpDrawKeep(el){var a=el.selectionStart,b=el.selectionEnd;rpDraw();var t=rpEl.querySelector('[data-rpraw]');if(t){t.focus();try{t.setSelectionRange(a,b)}catch(_){}}}
document.addEventListener('keydown',function(e){if(!rp||!rpEl||rpEl.hidden)return;
  if(e.key==='Escape'){e.preventDefault();rpClose();return}
  if(e.key==='Enter'&&!e.isComposing&&e.target.matches('input')&&!e.target.matches('[data-rpdate]')){e.preventDefault();e.target.blur()}},true);
/* the box at the bottom of each topic: a message (several lines, several links or text around the link) opens the sheet */
function rpIsMsg(s){s=String(s||'');var u=rpUrls(s),rest=s.replace(RP_URL,'').trim();return u.length!==1||/\n/.test(s.trim())||rLong(rest)||!!rpDue(rest)}  /* one link with a short label on one line still goes straight in */
document.addEventListener('paste',function(e){var t=e.target;if(!t||!t.dataset||t.dataset.rtin===undefined)return;
  var s=(e.clipboardData||window.clipboardData);s=s&&s.getData('text');if(!s||!rpIsMsg(s))return;
  e.preventDefault();t.value='';rpOpen(t.dataset.rtin,s)});
var _rpAdd=rtAdd;rtAdd=function(topic,inp){if(!inp)return;var raw=inp.value;
  if(!raw.trim()){rpOpen(topic,'');return}
  if(rpIsMsg(raw)){inp.value='';rpOpen(topic,raw);return}
  return _rpAdd(topic,inp)};
var _rpCard=rtCard;rtCard=function(k){return _rpCard(k).replace('placeholder="＋ 貼上連結" aria-label="貼上連結到','placeholder="＋ 貼上訊息" aria-label="貼上訊息或連結到').replace(' inputmode="url"','')};
/* list rows: 誰給的 + 期限 tags; 📝 only when there is a note of her own */
var _rpRow=rtRow;rtRow=function(r){var h=_rpRow(r),m=rtMeta(r);if(!m.from&&!m.due)return h;
  var dl=m.due&&!r.read?'<span class="rp-dl"><span class="rp-tag rp-tw'+(rpDays(m.due)<=2?' soon':'')+'">'+esc(rpDueTxt(m.due))+'</span></span>':'',tags=m.from?'<span class="rp-tag rp-tf">'+esc(m.from.split(' · ')[0])+'</span>':'';
  return h.replace('<span class="rt-s">',dl+'<span class="rt-s">'+tags).replace('<span class="rt-has">📝 有筆記</span>','')};
/* 補充資訊 panel: 誰給的 + 期限 fields, the 筆記 box shows only her text */
var _rpDraw=rtDraw;rtDraw=function(){_rpDraw.apply(this,arguments);var r=rtOpen&&rtFind(rtOpen);if(!r||!rtEl||rtEl.hidden)return;
  var m=rtMeta(r),ta=rtEl.querySelector('[data-rtf="note"]');if(!ta)return;ta.value=m.body;r._rpF=m.from;r._rpD=m.due;
  var lb=rtEl.querySelector('label[for="rt-note"]'),box=document.createElement('div');box.className='rp-meta';
  box.innerHTML='<label class="dx-lbl" for="rt-from">誰給的</label><input id="rt-from" class="rt-in" data-rpmf value="'+esc(m.from)+'" placeholder="可以空著" autocomplete="off" enterkeyhint="done">'+
    '<label class="dx-lbl" for="rt-due">期限</label><div class="rp-drow"><input id="rt-due" type="date" class="rp-date" data-rpmd value="'+esc(m.due)+'">'+(m.due?'<button type="button" class="rt-chip" data-rpmdx>不用期限</button>':'')+'</div>';
  if(lb)lb.parentNode.insertBefore(box,lb)};
function rpMetaSave(r,redraw){var ta=rtEl.querySelector('[data-rtf="note"]');r.note=rtNote(r._rpF,r._rpD,ta?ta.value:rtMeta(r).body);deskSave();if(redraw){rtDraw();render()}}
document.addEventListener('input',function(e){if(!rtEl||!rtEl.contains(e.target))return;var r=rtFind(rtOpen);if(!r)return;var d=e.target.dataset;
  if(d.rtf==='note'||d.rpmf!==undefined){if(d.rpmf!==undefined)r._rpF=e.target.value.trim();rpMetaSave(r,false)}});
document.addEventListener('change',function(e){if(!rtEl||!rtEl.contains(e.target)||e.target.dataset.rpmd===undefined)return;var r=rtFind(rtOpen);if(!r)return;r._rpD=e.target.value;rpMetaSave(r,true)});
document.addEventListener('click',function(e){if(!rtEl||!rtEl.contains(e.target)||!e.target.closest('[data-rpmdx]'))return;var r=rtFind(rtOpen);if(!r)return;r._rpD='';rpMetaSave(r,true)});
