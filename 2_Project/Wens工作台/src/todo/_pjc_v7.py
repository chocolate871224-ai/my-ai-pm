# 12/19 folder redesign (mockup _pjlog, she said "ok, ship it") + page colour #f8f8f8
import re
p='99_TEMP/todo/pjc.js';s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
def cut(a,b,new):
    global s
    i=s.index(a);j=s.index(b,i);s=s[:i]+new+s[j:]
rep("var PC_WHO={sv:['我方送審','主辦回覆','3D 建模','音場模擬']","var PC_RD=['收件','調整','送審','核可','定版'],PC_RDNOW=['收件','調整中','送審中','已核可','定版'],PC_RDW=['我方整理中','我方整理中','主辦確認中','',''];\nvar PC_WHO={sv:['3D 建模','音場模擬','我方送審','主辦回覆']")
rep("  if(!p.q)p.q=[];","""  /* 器材清單 has the same step track + version as Soundvision; older records only had a wait text */
  if(p.rd.st==null){var rn=p.rd.log.filter(function(x){return x[1]==='我方送審'}).length,rl=p.rd.log[p.rd.log.length-1];
    p.rd.st=!p.rd.wait?3:p.rd.wait==='主辦確認中'?2:1;p.rd.ver=Math.max(1,rn+(p.rd.st===1&&rl&&rl[1]==='主辦回覆'?1:0))}
  if(!p.q)p.q=[];""")
cut("function pcRdVer(p)","function pcSvNow(p)","")
cut("function pcRdNow(p)","function pcClNow(p)","""function pcRdNow(p){var r=p.rd;if(r.st>=3)return {t:'<span class="pc-ok">✓ v'+r.ver+' '+PC_RDNOW[r.st]+'</span>',sub:''};
  return {t:'v'+r.ver+' · '+PC_RDNOW[r.st]+(r.log.length?'（'+pcDay(pcSince(r.log))+'）':''),sub:pcDep(p)[0]}}
/* the Rider line that follows Soundvision by itself: [text, class] */
function pcDep(p){var s=p.sv;if(s.st>=4)return ['✓ Soundvision v'+s.ver+' 已核可 · 喇叭數量可以定了',' ok'];
  if(s.st===3)return ['Soundvision 退回修改 v'+s.ver+' · 喇叭數量可能要跟著改',' warn'];
  return ['喇叭數量跟著 Soundvision · 現在 v'+s.ver+' '+PC_SVNOW[s.st],'']}
""")
rep("p.rd.wait?pcSince(p.rd.log):-1)","p.rd.st<3?pcSince(p.rd.log):-1)")
cut("function pcLogF(sec,ph)","function pcStageSeg(p)","""/* a faint empty row that opens when tapped: who / category + ✕ ✓ */
function pcGh(k){var q=k==='q',o=q?PC_QC:PC_WHO[k];
  return '<div class="pc-gh" data-pcgh="'+k+'"><label class="pc-ghl"><span aria-hidden="true">＋</span><input class="pc-gin" '+(q?'data-pcqn':'data-pcln="'+k+'"')+' aria-label="新增'+(q?'補充提醒':'紀錄')+'"></label><div class="pc-ghm"><select class="pc-in" '+(q?'data-pcqc aria-label="類別"':'data-pclw="'+k+'" aria-label="誰"')+'>'+o.map(function(w){return '<option>'+w+'</option>'}).join('')+'</select>'+
    (q?'<input class="pc-in cost" data-pcqp inputmode="numeric" placeholder="$" aria-label="費用">':'')+'<span class="sp"><button type="button" class="pc-ib" data-pcghx aria-label="取消">✕</button><button type="button" class="pc-ib ok" '+(q?'data-pcqa':'data-pclog="'+k+'"')+' aria-label="加進去">✓</button></span></div></div>'}
function pcTrk(a,st,key,fin){return '<ol class="pc-trk" style="grid-template-columns:repeat('+a.length+',minmax(0,1fr))" aria-label="步驟，點一站可調整">'+a.map(function(n,i){var c=i<st?'done':i===st?(i===a.length-1?'fin':'cur'):'';return '<li class="'+c+'"><button type="button" data-'+key+'="'+i+'" aria-pressed="'+(i===st)+'"><i></i>'+(fin&&i===a.length-1&&st===i?fin:n)+'</button></li>'}).join('')+'</ol>'}
function pcVer(k,v){return '<span class="pc-ver">版本<button type="button" class="pc-ib sm" data-pcvd="'+k+'" aria-label="版本減一"><i>－</i></button><b>v'+v+'</b><button type="button" class="pc-ib sm" data-pcvu="'+k+'" aria-label="版本加一"><i>＋</i></button></span>'}
function pcRes(k){return '<div class="pc-dv"></div><div class="pc-res"><span>主辦回覆</span><button type="button" class="yes" data-'+k+'="ok">✓ 核可</button><button type="button" class="no" data-'+k+'="back">✕ 退回</button></div>'}
function pcNxt(k,v,t,hint){return '<div class="pc-dv"></div><div class="pc-nxt"><button type="button" data-'+k+'="'+v+'">'+t+'</button><span>'+hint+'</span></div>'}
""")
# facts form: in the folder ✕ ✓ live in the header
rep("function pcForm(p){var n=!p;","function pcForm(p){var n=!p,btm=n;")
rep("f('note','目前狀況',p.note,'','w2'):'')+'</div>'+\n    '<div class=\"pc-btns\">","f('note','目前狀況',p.note,'','w2'):'')+'</div>'+(!btm?'':\n    '<div class=\"pc-btns\">")
rep("""data-pcfsave aria-label="'+(n?'建立':'存')+'">✓</button></div>'}""","""data-pcfsave aria-label="建立">✓</button></div>')}""")
cut("function pcClose(p,open)","function pcPage()","""function pcLb(t,hint,r){return '<div class="pc-lb"><h3>'+t+'</h3>'+(hint?'<span class="h">'+hint+'</span>':'')+(r||'')+'</div>'}
function pcCnt(a){return '<span class="pc-ver">'+a.filter(Boolean).length+'/6</span>'}
function pcClose(p){return '<div class="pc-sec pc-clo">'+pcLb('🧾 結案流程',p.ph==='close'?'':'結案中時移到最上面',pcCnt(p.c6))+'<label class="pc-amt"><small>含稅承接金額</small><input class="pc-in" data-pcamt inputmode="numeric" placeholder="$" value="'+(+p.amt?pjMoney(p.amt):'')+'"></label>'+pcChecks(p.c6,'pccl',PC_CL)+'</div>'}
function pcSub(l,on){return on&&l.length?'<div class="pc-sub">'+pcDay(pcSince(l))+'</div>':''}
function pcDetail(p){var ph=pjPhone(),s,r,N,tds=pjTodos(p).slice().sort(function(a,b){return (a.done?1:0)-(b.done?1:0)}),ed=pcEdit==='facts';
  var sec=function(ico,t,n,body){return '<section class="pj-sec"><div class="pj-sh"><span>'+ico+' '+t+(n!==''?' <small>'+n+'</small>':'')+'</span></div>'+body+'</section>'};
  var fr=function(k,v){return '<div><span>'+k+'</span><b>'+v+'</b></div>'};
  var h='<div class="pc-fh"><b class="pc-title">'+esc(p.n||'（未命名）')+'</b>'+(ed?'<button type="button" class="pc-ib bd" data-pcfcancel aria-label="取消">✕</button><button type="button" class="pc-ib ok" data-pcfsave aria-label="存">✓</button>':'<button type="button" class="pc-ib bd" data-pcfedit aria-label="編輯基本資料">✏️</button>'+(ph?'':'<button type="button" class="pc-ib" data-pjclose aria-label="關閉">✕</button>'))+'</div>'+pcStageSeg(p);
  if(ed)h+=pcForm(p);
  else h+='<div class="pc-facts">'+fr('客戶',esc(p.cl||'—'))+fr('場地',esc(p.v||'—'))+fr('演出',pcShow(p)||'—')+fr('進場',(pjMD(p.go)||'—')+(p.go?'（'+pjLeft(pjDays(p.go))+'）':''))+fr('案號',esc(p.code||'—'))+'</div>';
  if(p.ph==='pend')h+='<div class="pc-sec">'+pcLb('📍 目前狀況')+(pcEdit&&pcEdit.note===p.id?'<div class="pc-st wide">'+pcNoteEd(p)+'</div>':'<div class="pc-now sm">'+esc(p.note||'（還沒寫）')+'<button type="button" class="pc-ib" data-pcne="'+p.id+'" aria-label="修改狀況">✏️</button></div>')+'</div>';
  else{
    if(p.ph==='close')h+=pcClose(p);
    s=p.sv;r=p.rd;
    h+='<div class="pc-sec" data-pcsec="sv">'+pcLb('🔊 Soundvision','點步驟可改狀態',pcVer('sv',s.ver))+'<div class="pc-bx"><div class="pc-now">'+(s.st>=4?'<span class="pc-ok">✓ v'+s.ver+(s.st===5?' 核可 · 平面圖已完成':' 已核可')+'</span>':'v'+s.ver+' · '+PC_SVNOW[s.st])+'</div>'+pcSub(s.log,s.st<4)+pcTrk(PC_SV,s.st,'pcsvst','平面圖已完成');
    N={0:['next','建模完成','接著音場模擬'],1:['next','送審 v'+s.ver,'交給主辦確認'],3:['send','送審 v'+s.ver,'交給主辦確認'],4:['plan','平面圖完成','']}[s.st];
    h+=(s.st===2?pcRes('pcsv'):N?pcNxt('pcsv',N[0],N[1],N[2]):'')+'</div>'+pcGh('sv')+pcTl('sv',s.log)+'</div>';
    var dp=pcDep(p);
    h+='<div class="pc-sec" data-pcsec="rd">'+pcLb('🎛 器材清單 Rider','點步驟可改狀態',pcVer('rd',r.ver))+'<div class="pc-bx"><div class="pc-now">'+(r.st>=3?'<span class="pc-ok">✓ v'+r.ver+' '+PC_RDNOW[r.st]+'</span>':'v'+r.ver+' · '+PC_RDNOW[r.st])+'</div>'+pcSub(r.log,r.st<3)+(r.item?'<div class="pc-sub">待確認：'+esc(r.item)+'</div>':'')+
      '<button type="button" class="pc-dep'+dp[1]+'" data-pcgosv>'+dp[0]+' ›</button>'+pcTrk(PC_RD,r.st,'pcrdst');
    N={1:['send','送審 v'+r.ver,'交給主辦確認'],3:['fin','定版','之後改動要開新版']}[r.st];
    h+=(r.st===2?pcRes('pcrd'):N?pcNxt('pcrd',N[0],N[1],N[2]):'')+'</div>'+pcGh('rd')+pcTl('rd',r.log)+'</div>';
    h+='<div class="pc-sec">'+pcLb('📌 補充提醒','額外購買、外租、追加')+pcGh('q')+p.q.map(function(x,i){return [x,i]}).reverse().map(function(a){var x=a[0],i=a[1];return '<div class="pc-qw'+(pcFlash==='q:'+i?' pc-flash':'')+'"><span class="pc-tag'+(x[1]==='追加'?' me':'')+'">'+esc(x[1])+'</span><span>'+esc(x[0])+'</span><span class="c">'+(+x[2]?'$'+pjMoney(x[2]):'')+'</span><button type="button" class="pc-ib" data-pcqd="'+i+'" aria-label="刪除">🗑</button></div>'}).join('')+'</div>';
    h+='<div class="pc-sec">'+pcLb('🚚 進場前','',pcCnt(p.g6))+pcChecks(p.g6,'pcg',PC_GO)+'</div>';
    if(p.ph!=='close')h+=pcClose(p);
  }
  h+=sec('📝','備註','','<textarea class="pj-brief" data-pcmemo rows="4" placeholder="合作內容、重點、禁忌…">'+esc(p.memo||'')+'</textarea>')+pjMore(p,sec,tds)+
    '<div class="pj-end"><button type="button" class="btn pj-rm" data-pjdel>刪除專案</button></div>';
  return (ph?'<button type="button" class="pj-back" data-pjclose>‹ 專案管理</button>':'')+'<div class="pj-d pc-d">'+h+'</div>'}
""")
# keep a half-typed row when something else in the folder is tapped
rep("dy=dr?dr.scrollTop:0;render();","dy=dr?dr.scrollTop:0,dft=[].map.call(document.querySelectorAll('.pc-gh.open'),function(g){return [pjOpen,g.dataset.pcgh,[].map.call(g.querySelectorAll('input,select'),function(x){return x.value})]});render();\n  dft.forEach(function(a){if(a[1]===pcSent||a[0]!==pjOpen||!a[2][0].trim())return;var g=document.querySelector('[data-pcgh=\"'+a[1]+'\"]');if(g){g.classList.add('open');g.querySelectorAll('input,select').forEach(function(x,i){x.value=a[2][i]})}});pcSent='';\n  ")
rep("pcFlash=null,pcFlashP=null;\nfunction pcIso","pcFlash=null,pcFlashP=null,pcSent='';\nfunction pcIso")
rep("if(d.pcvu!==undefined){pcDo(p,'版本改為 v'+(p.sv.ver+1),function(){p.sv.ver++});return}","""if(d.pcvu||d.pcvd){var vk=d.pcvu||d.pcvd,vo=p[vk],vn=vo.ver+(d.pcvu?1:-1);if(vn<1)return;pcDo(p,(vk==='rd'?'器材清單':'Soundvision')+'改為 v'+vn,function(){vo.ver=vn});return}
  if(d.pcrdst){var rk=+d.pcrdst;if(rk===p.rd.st)return;pcDo(p,'步驟調到「'+PC_RD[rk]+'」',function(){pcRdSet(p,rk)});return}
  if(d.pcgosv!==undefined){var sv0=document.querySelector('[data-pcsec="sv"]');if(sv0){sv0.style.scrollMarginTop=pjPhone()?'120px':'64px';sv0.scrollIntoView({behavior:'smooth',block:'start'});sv0.classList.remove('pc-flash');void sv0.offsetWidth;sv0.classList.add('pc-flash')}return}
  if(d.pcghx!==undefined){var gx=b.closest('.pc-gh');gx.querySelectorAll('input').forEach(function(x){x.value='';x.blur()});gx.classList.remove('open');return}""")
cut("  if(d.pcvd!==undefined)","  var sv=d.pcsv","")
rep("  if(d.pclog==='sv')","""  var rv=d.pcrd;
  if(rv==='send'){pcDo(p,'已記下',function(){pcRdSet(p,2);pcRdLog(p,[t0,'我方送審','Rider v'+p.rd.ver])});return}
  if(rv==='ok'){pcDo(p,'已記下：Rider v'+p.rd.ver+' 核可',function(){pcRdSet(p,3);pcRdLog(p,[t0,'主辦回覆','核可 v'+p.rd.ver])});return}
  if(rv==='back'){pcDo(p,'已記下：Rider v'+p.rd.ver+' 退回',function(){p.rd.ver++;pcRdSet(p,1);pcRdLog(p,[t0,'主辦回覆','退回，調整 v'+p.rd.ver])});return}
  if(rv==='fin'){pcDo(p,'已記下：Rider v'+p.rd.ver+' 定版',function(){pcRdSet(p,4);pcRdLog(p,[t0,'我方送審','v'+p.rd.ver+' 定版'])});return}
  if(d.pclog==='sv')""")
rep("return}pcDo(p,'已記下',function(){pcSvLog(p,[t0,sw,sn])})","return}pcSent='sv';pcDo(p,'已記下',function(){pcSvLog(p,[t0,sw,sn])})")
cut("  if(d.pclog==='rd')","  if(d.pcqa","""  if(d.pclog==='rd'){var w=pcVal('[data-pclw="rd"]'),n=pcVal('[data-pcln="rd"]');if(!n){var i3=document.querySelector('[data-pcln="rd"]');if(i3)i3.focus();return}pcSent='rd';pcDo(p,'已記下',function(){pcRdLog(p,[t0,w,n])});return}
""")
rep("    pcDo(p,'已加入補充提醒'","    pcSent='q';pcDo(p,'已加入補充提醒'")
rep("function pcSvLog(p,x)","function pcRdSet(p,k){p.rd.st=k;p.rd.wait=PC_RDW[k];p.rd.item=''}\nfunction pcRdLog(p,x){p.rd.log.push(x);pcFlash='rd:'+(p.rd.log.length-1)}\nfunction pcSvLog(p,x)")
cut("document.addEventListener('toggle'","document.addEventListener('keydown'","document.addEventListener('focusin',function(e){if(e.target.classList&&e.target.classList.contains('pc-gin'))e.target.closest('.pc-gh').classList.add('open')});\ndocument.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229&&e.target.classList&&e.target.classList.contains('pc-gin')){e.preventDefault();e.target.closest('.pc-gh').querySelector('.pc-ib.ok').click()}});\n")
s=s.replace("if(ns==='close')sp._clo=1","").replace("p._clo=1;","")
rep("   - folder: facts","   - 12/19 folder v2 (mockup _pjlog): label + small hint, soft status box, one fine dashed divider, faint ＋ rows, Rider track 收件→定版\n   - folder: facts")
js=s

p='99_TEMP/todo/pjc.css';s=open(p).read()
i=s.index("  @media(max-width:720px){")
new='''  /* 12/19 folder v2 (mockup _pjlog): compact 32px controls, status in a soft box, one fine dashed divider, faint add rows */
  .pc-d{--px:26px}
  .pc-d .pc-ib{width:32px;height:32px;font-size:14px}.pc-d .pc-fh .pc-ib{font-size:15px}
  .pc-d .pc-ib.sm{font-size:14px;font-weight:700;background:none}
  .pc-d .pc-ib.sm i{width:26px;height:26px;border:1px solid var(--line);border-radius:8px;background:var(--surface);display:grid;place-items:center;font-style:normal;line-height:1}
  .pc-d .pc-in{min-height:32px;padding:4px 8px}
  .pc-d .pc-stage button{min-height:32px;border-radius:10px}
  .pc-d .pc-facts{font-size:15px;gap:0 16px;margin:8px 0 0}
  .pc-facts>div{display:flex;align-items:center;gap:10px;min-height:30px}.pc-facts>div>span{width:4em;flex:none;font-size:13px;color:var(--muted)}.pc-facts>div>b{font-weight:400;min-width:0;overflow-wrap:anywhere}
  .pc-d .pc-sec{margin:16px calc(-1*var(--px)) 0;padding:16px var(--px) 0}
  .pc-lb{display:flex;align-items:center;gap:8px;margin:0 0 8px;min-height:32px}
  .pc-d .pc-lb h3{font-size:15px;font-weight:700;color:var(--ink);white-space:nowrap}.pc-lb .h{font-size:12px;color:var(--muted);min-width:0}
  .pc-d .pc-ver{font-size:12px;gap:0;white-space:nowrap}.pc-d .pc-ver b{font-size:14px}
  .pc-bx{background:var(--bg);border-radius:12px;padding:12px 14px;margin:0 0 6px}
  .pc-d .pc-bx .pc-now{margin:0;line-height:26px}
  .pc-sub{font-size:12px;line-height:18px;color:var(--muted)}
  .pc-dep{display:block;border:0;background:none;padding:7px 0;margin:-3px 0 -7px;font:inherit;font-size:12px;line-height:18px;color:var(--muted);text-align:left;cursor:pointer}
  .pc-dep.ok{color:var(--pc-ok);font-weight:700}.pc-dep.warn{color:var(--pc-warn);font-weight:700}
  .pc-dv{height:1px;margin:10px 0;background:linear-gradient(to right,var(--line) 55%,transparent 0) 0 0/6px 1px repeat-x}
  .pc-d .pc-trk{margin:10px 0 0}.pc-d .pc-trk li::before{top:9px}
  .pc-d .pc-trk button{min-height:40px;padding:0;line-height:16px}
  .pc-d .pc-trk button i{width:20px;height:20px;font-size:10px}
  .pc-d .pc-trk li.cur button i{box-shadow:0 0 0 3px color-mix(in srgb,var(--em) 20%,transparent)}.pc-d .pc-trk li.cur button i::after{width:8px;height:8px}
  .pc-d .pc-nxt{margin:0;font-size:12px}.pc-d .pc-nxt button{min-height:32px}
  .pc-d .pc-res{display:grid;grid-template-columns:auto 1fr 1fr;gap:6px;align-items:center;border:0;background:none;padding:0;margin:0}
  .pc-d .pc-res span{font-size:12px;color:var(--muted);margin-right:2px}
  .pc-d .pc-res button{min-height:32px;border-radius:10px;font:inherit;font-size:14px;font-weight:700;border:1.5px solid;cursor:pointer}
  .pc-d .pc-res .yes{border-color:var(--pc-ok)}.pc-d .pc-res .no{border-color:var(--pc-no)}
  .pc-d .pc-tl{font-size:14px}.pc-d .pc-tl li{grid-template-columns:3em 1fr auto;min-height:32px;border-bottom:0}.pc-d .pc-tl li.ed{grid-template-columns:9.5em 7em 1fr}.pc-d .pc-tl .d{font-size:12px}
  .pc-d .pc-ops{opacity:.6}.pc-d .pc-qw{min-height:32px;border-bottom:0}
  .pc-ghl{display:grid;grid-template-columns:3em 1fr;gap:8px;align-items:center;min-height:32px;cursor:text}.pc-ghl span{color:var(--muted);opacity:.55;font-size:16px;padding-left:2px}
  .pc-gin{border:0;border-bottom:1px solid transparent;background:none;padding:3px 0;min-width:0;width:100%;outline:0;font:inherit;font-size:14px;color:var(--ink)}
  .pc-gh.open .pc-gin{border-bottom-color:var(--line)}.pc-gh.open .pc-ghl span{opacity:1;color:var(--em)}
  .pc-ghm{display:none;gap:6px;align-items:center;padding:4px 0 6px calc(3em + 8px)}.pc-gh.open .pc-ghm{display:flex}
  .pc-ghm .pc-in{width:auto}.pc-ghm .pc-in.cost{width:5.5em}.pc-ghm .sp{margin-left:auto;display:flex;gap:4px}
  .pc-d .pc-ck button{min-height:32px;gap:8px}.pc-d .pc-box{width:18px;height:18px}.pc-d .pc-box i{width:18px;height:18px;font-size:11px}
  .pc-d .pc-ck button[aria-checked="true"] .pc-box i{background:var(--ink);border-color:var(--ink);color:var(--sheet)}.pc-d .pc-ck button[aria-checked="true"] span:last-child{text-decoration:none}
  .pc-d>.pj-sec{margin:16px calc(-1*var(--px)) 0;padding:14px var(--px) 0}
'''
s=s[:i]+new+s[i:]
k=s.index("    .pc-qf{grid-template-columns:1fr 1fr}");m=s.index("    .pc-tl li.ed{",k)
s=s[:k]+"    .pc-d{--px:16px;background:var(--sheet);border:1px solid var(--line);border-radius:18px;padding:0 16px 14px}\n    .pc-d .pc-fh{position:sticky;top:calc(56px + env(safe-area-inset-top,0px));z-index:3;background:var(--sheet);padding:14px 0 8px;border-radius:18px 18px 0 0}.pc-d .pc-facts{grid-template-columns:1fr}\n    .pc-d .pc-tl li.ed{grid-template-columns:1fr 1fr}\n"+s[m:]
for dead in ["  .pc-lf{","  .pc-lf select{","  .pc-qf{","  .pc-det summary{","  .pc-det summary::"]:
    x=s.index(dead);y=s.index("\n",x)+1;s=s[:x]+s[y:]
css=s

p='99_TEMP/basket/base.html';s=open(p).read()
rep("--shell:#ffffff; --canvas:#f2f2f2;","--page:#f8f8f8; --under:#f8f8f8; --shell:#ffffff; --canvas:#f2f2f2;")
assert s.count("  --shell:#1a1b1a; --canvas:#111211;")==2
s=s.replace("  --shell:#1a1b1a; --canvas:#111211;","  --page:#1a1b1a; --under:#111211; --shell:#1a1b1a; --canvas:#111211;")
rep("body{background:var(--canvas);","body{background:var(--under);")
rep(".sheet{background:var(--sheet);",".sheet{background:var(--page);")
for sel in [r'(\n\.top\{[^}]*?background:)var\(--shell\)',r'(\nbody::before\{[^}]*?background:)var\(--shell\)',r'(\n\.side\{[^}]*?background:)var\(--shell\)']:
    s,n=re.subn(sel,r'\1var(--page)',s);assert n==1,sel
rep("'#1a1b1a':'#ffffff')","'#1a1b1a':'#f8f8f8')")
# write all three only when every replacement matched
open('99_TEMP/todo/pjc.js','w').write(js);open('99_TEMP/todo/pjc.css','w').write(css);open(p,'w').write(s);print('ok')
