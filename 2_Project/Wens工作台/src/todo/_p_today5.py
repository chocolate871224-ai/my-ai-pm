import shutil
P = '99_TEMP/todo/'
shutil.copy(P + 'home_module.js', P + 'home_module.pre_t5.js')
shutil.copy(P + 'home.css', P + 'home.pre_t5.css')
shutil.copy(P + 'dx.js', P + 'dx.pre_t5.js')
s = open(P + 'home_module.js', encoding='utf-8').read()


def R(a, b):
    global s
    assert s.count(a) == 1, a[:90]
    s = s.replace(a, b, 1)


# ---- 1. 開賣 leaves 提醒 and gets its own box; new 今天的演出 box (approved 12/5, mockup 9G7U1YbNdJ8gyWSyJj4YG2) ----
R("""  if(evs)evs.live.forEach(function(x){var d=x.e.s.slice(0,10);if(x.L!=='tix'||(d!==tk&&d!==tm))return;
    out.push({ic:'🎫',tix:true,t:x.e.t+' '+(d===tk?'今天':'明天')+(x.e.all?'':' '+x.e.s.slice(11,16))+' 開賣',s:x.e.loc&&!/^https?:/i.test(x.e.loc)?x.e.loc:'',act:x.e.url?'<a class="hm-go" href="'+esc(x.e.url)+'" target="_blank" rel="noopener">購票頁</a>':''})});
""", "")
R("function hmReview(evs){",
  """/* 12/5 開賣: today + tomorrow, its own box */
function hmTix(evs){if(!evs)return '';var tk=isoD(TODAY),tm=isoD(addDays(TODAY,1)),L=evs.live.filter(function(x){var d=x.e.s.slice(0,10);return x.L==='tix'&&(d===tk||d===tm)}).sort(function(a,b){return a.e.s<b.e.s?-1:1});
  if(!L.length)return '';return '<section class="hm-box hm-tix"><div class="hm-h"><h2>🎫 開賣</h2><button type="button" class="hm-more" data-hmgo="live">演出售票 ›</button></div>'+L.map(function(x){var d=x.e.s.slice(0,10),lc=x.e.loc&&!/^https?:/i.test(x.e.loc)?x.e.loc:'';
    return '<div class="hm-ri tix"><span class="hm-ic">🎫</span><div class="hm-rt"><span>'+esc(x.e.t)+'</span><small>'+(d===tk?'今天':'明天')+(x.e.all?'':' '+x.e.s.slice(11,16))+' 開賣'+(lc?' · '+esc(lc):'')+'</small></div><span class="hm-pill '+(d===tk?'today':'soon')+'">'+(d===tk?'今天':'明天')+'</span>'+(x.e.url?'<a class="hm-go" href="'+esc(x.e.url)+'" target="_blank" rel="noopener">購票頁</a>':'')+'</div>'}).join('')+'</section>'}
/* 12/5 今天的演出 */
function hmGigs(evs){if(!evs)return '';var tk=isoD(TODAY),L=evs.live.filter(function(x){return x.L!=='tix'&&x.e.s.slice(0,10)===tk}).sort(function(a,b){return a.e.s<b.e.s?-1:1});
  if(!L.length)return '';var top=L.slice(0,5);return '<section class="hm-box hm-gig"><div class="hm-h"><h2>🎤 今天的演出</h2><button type="button" class="hm-more" data-hmgo="live">演出售票 ›</button></div>'+top.map(function(x){var lc=x.e.loc&&!/^https?:/i.test(x.e.loc)?x.e.loc:'';
    return '<div class="hm-ri gig"><span class="hm-tm2">'+(x.e.all?'整天':x.e.s.slice(11,16))+'</span><span class="hm-ic">🎤</span><div class="hm-rt"><span>'+esc(x.e.t)+'</span>'+(lc?'<small>'+esc(lc)+'</small>':'')+'</div></div>'}).join('')+(L.length>5?'<p class="hm-sub">還有 '+(L.length-5)+' 場</p>':'')+'</section>'}
function hmReview(evs){""")
R("  return h+'<div class=\"hm-grid\">'+pri+rem+sch+rd+'</div>'}",
  "  return h+'<div class=\"hm-grid\"><div class=\"hm-col\">'+pri+sch+'</div><div class=\"hm-col\">'+rem+hmTix(evs)+hmGigs(evs)+rd+'</div></div>'}")

# ---- 2. 感恩筆記 in the evening review, saved with 收工 ----
R("var hmSkip=0,hmRvOpen=false,hmFeel='',hmNote='';", "var hmSkip=0,hmRvOpen=false,hmFeel='',hmNote='',hmGr=['','',''];")
R("""  h+='<div class="hm-rvsec"><b>一句話記下今天</b><textarea id="hmNote" rows="2" placeholder="例如：面試資料比想像中快弄完，下次早上先做">'+esc(hmNote)+'</textarea></div>';""",
  """  h+='<div class="hm-rvsec"><b>一句話記下今天</b><textarea id="hmNote" rows="2" placeholder="例如：面試資料比想像中快弄完，下次早上先做">'+esc(hmNote)+'</textarea></div>';
  h+='<div class="hm-rvsec hm-grs"><b>🙏 感恩筆記 <small>今天想感謝的 3 件事，寫 1 件也可以</small></b>'+[0,1,2].map(function(i){return '<label class="hm-gl"><span>'+(i+1)+'.</span><input data-hmgr="'+i+'" value="'+esc(hmGr[i])+'" placeholder="'+(i?'':'想感謝的人或事')+'" aria-label="感恩的事 '+(i+1)+'"></label>'}).join('')+'</div>';""")
R("""    hmDay(isoD(hmRvDay())).items.push({s:'復盤',t:txt||'收工 ✓',src:'me',key:'',edited:true,hide:false});hmRvOpen=false;""",
  """    var hd=hmDay(isoD(hmRvDay()));hd.items.push({s:'復盤',t:txt||'收工 ✓',src:'me',key:'',edited:true,hide:false});
    hmGr.forEach(function(g){g=String(g||'').trim();if(g)hd.items.push({s:'感恩',t:g,src:'me',key:'',edited:true,hide:false})});hmGr=['','',''];hmRvOpen=false;""")
R("document.addEventListener('input',function(e){if(e.target.id==='hmNote')hmNote=e.target.value});",
  "document.addEventListener('input',function(e){if(e.target.id==='hmNote')hmNote=e.target.value;else if(e.target.dataset&&e.target.dataset.hmgr)hmGr[+e.target.dataset.hmgr]=e.target.value});")
# done card also lists what she was thankful for
R("""  if(hmRvDone())return '<section class="hm-box hm-rv done"><h2>🌙 今日復盤</h2><p class="hm-sub">收工了 ✓'+(hmRvDone()==='收工 ✓'?'':' '+esc(hmRvDone()))+'</p></section>';""",
  """  if(hmRvDone()){var gw=WL.filter(function(x){return x.d===tk})[0],gr=gw?gw.items.filter(function(i){return i.s==='感恩'&&!i.hide}):[];
    return '<section class="hm-box hm-rv done"><h2>🌙 今日復盤</h2><p class="hm-sub">收工了 ✓'+(hmRvDone()==='收工 ✓'?'':' '+esc(hmRvDone()))+'</p>'+gr.map(function(i){return '<p class="hm-sub hm-grd">🙏 '+esc(i.t)+'</p>'}).join('')+'</section>'}""")
open(P + 'home_module.js', 'w', encoding='utf-8').write(s)

c = open(P + 'home.css', encoding='utf-8').read()
c += """
/* 12/5 今天: two columns of boxes (開賣 and 今天的演出 sit under 提醒); phone = one column in a set order */
.hm-grid{grid-template-areas:none!important}
.hm-col{display:flex;flex-direction:column;gap:16px;min-width:0}
@media (max-width:760px){.hm-col{display:contents}.hm-pri{order:1}.hm-rem{order:2}.hm-tix{order:3}.hm-gig{order:4}.hm-sch{order:5}.hm-rd{order:6}}
.hm-ri.gig .hm-ic{background:var(--em2-soft,color-mix(in srgb,var(--em) 12%,var(--sheet)))}
.hm-tm2{flex:none;width:42px;font-size:13px;font-weight:700;font-variant-numeric:tabular-nums}
.hm-grs b small{font-weight:400;color:var(--muted);font-size:12px}
.hm-gl{display:flex;align-items:center;gap:8px}
.hm-gl span{flex:none;width:18px;text-align:right;font-size:13px;color:var(--muted)}
.hm-gl input{flex:1;min-width:0;height:40px;border:1px solid var(--line);border-radius:10px;background:var(--surface,var(--sheet));color:var(--ink);font:inherit;font-size:16px;padding:0 12px}
.hm-gl input:focus{outline:none;border-color:var(--em)}
.hm-grd{color:var(--ink)}
"""
open(P + 'home.css', 'w', encoding='utf-8').write(c)

# ---- 工作日誌: 感恩 lines sit under the 復盤 line of that day ----
s = open(P + 'dx.js', encoding='utf-8').read()
R("    if(x.s==='復盤'){if(!D.rv)D.rv={x:x,k:k};return}",
  "    if(x.s==='復盤'){if(!D.rv)D.rv={x:x,k:k};return}\n    if(x.s==='感恩'){(D.gr=D.gr||[]).push({x:x,k:k});return}")
R("return by[d]}).filter(function(D){return D.rv||D.items.length||D.edit})}",
  "return by[d]}).filter(function(D){return D.rv||D.gr||D.items.length||D.edit})}")
R("""<span class="wt">'+esc(D.rv.x.t)+'</span><span class="wpen" aria-hidden="true">✎</span></button>'}""",
  """<span class="wt">'+esc(D.rv.x.t)+'</span><span class="wpen" aria-hidden="true">✎</span></button>'}
    (D.gr||[]).forEach(function(g){h+=wEdit===g.k?wlEditRow(g.x,g.k):'<button type="button" class="wrow wgr" data-wedit="'+g.k+'"><span class="wico" title="感恩">🙏</span><span class="wt">'+esc(g.x.t)+'</span><span class="wpen" aria-hidden="true">✎</span></button>'});""")
R("['完成','進行中','延後','復盤'].map(function(s){", "['完成','進行中','延後','復盤','感恩'].map(function(s){")
open(P + 'dx.js', 'w', encoding='utf-8').write(s)
print('ok')
