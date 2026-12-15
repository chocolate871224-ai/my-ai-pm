import shutil
p='99_TEMP/basket/basket_module.js'
shutil.copy(p,'99_TEMP/basket/basket_module.pre_omfix.js')
s=open(p,encoding='utf-8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:80]
    s=s.replace(a,b)

# 1. clicks / typing inside the mail block (paste field, links) must not fold or drag the card
rep("""if(!c||e.button>0||e.target.closest('.oc-edit,.oc-it,.oc-acts'))return;""",
    """if(!c||e.button>0||e.target.closest('.oc-edit,.oc-it,.oc-acts,.om-det'))return;""")
rep("""  if((t=e.target.closest('.ocard'))&&!justDragged){""",
    """  if((t=e.target.closest('.ocard'))&&!justDragged&&!e.target.closest('.om-det')){""")
rep("""document.addEventListener('keydown',function(e){var c=e.target.closest&&e.target.closest('.ocard');if(c&&""",
    """document.addEventListener('keydown',function(e){var c=e.target.closest&&e.target.closest('.ocard');if(c&&!e.target.closest('.om-det')&&""")

# 6/7. ship mails: exact brand first; substring only on the shop names + the order mail's items; several cards → no shared total
rep("""  var txt=omNorm(all.map(function(x){return (x.shop||'')+' '+omItems(x).map(function(y){return y.n}).join(' ')}).join(' '));if(!txt)return [];""",
    """  var txt=omNorm(all.map(function(x){return (x.shop||'')+' '+(x.kind==='order'?omItems(x).map(function(y){return y.n}).join(' '):'')}).join(' '));if(!txt)return [];""")
rep("""  return Object.keys(best).map(function(b){return best[b]}).filter(function(k,i,a){return a.indexOf(k)===i})}""",
    """  var ex=Object.keys(best).filter(function(b){return keys.indexOf(b)>=0});if(ex.length)best=ex.reduce(function(r,b){r[b]=best[b];return r},{});
  return Object.keys(best).map(function(b){return best[b]}).filter(function(k,i,a){return a.indexOf(k)===i})}""")
rep("""  hit.forEach(function(k){var o=ORDERS[k];
  if(m.ono&&!o.ono){o.ono=m.ono;var om=OM.filter(function(x){return x.ono===m.ono&&x.kind==='order'})[0];if(om){if(!o.mail)o.mail=om.link;if(!o.url)o.url=om.url;if(!o.total)o.total=om.total;if(!o.store)o.store=om.store}}
  if(m.kind==='ship'&&!o.track){o.track=m.track;o.sentOn=m.sent}""",
    """  var one=hit.length===1;hit.forEach(function(k){var o=ORDERS[k];
  if(m.ono&&!o.ono){o.ono=m.ono;var om=OM.filter(function(x){return x.ono===m.ono&&x.kind==='order'})[0];if(om){if(!o.mail)o.mail=om.link;if(!o.url)o.url=om.url;if(one&&!o.total)o.total=om.total;if(!o.store)o.store=om.store}}
  if(m.kind==='ship'&&!o.track)o.track=m.track;if(m.kind==='ship'&&!o.sentOn&&m.sent)o.sentOn=m.sent;""")

# 2/3/4/5. auto-link: only recent, non-meetup, single-brand mails; its own undo that touches nothing else
rep("""  var mt=omMatches(m);if(mt.length!==1)return;var b=omBrand(m);snap('自動連信 '+b);omLink(mt[0],m);omSet(m,'linked');
  toast('🔗 '+b+'的訂購信自動接上這筆訂單',false,'<button type="button" data-omauto="'+esc(m.id)+'">復原</button>')})}
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-omauto]');if(!t)return;e.stopPropagation();
  var m=OM.filter(function(x){return x.id===t.dataset.omauto})[0];undo();if(m)omSet(m,'ask');render()},true);""",
    """  var kb=omKnownBrands(),it=omNorm(omItems(m).map(function(y){return y.n}).join(' '));if(kb.filter(function(b){return it.indexOf(omNorm(b))>=0}).length>1)return;/* a parcel of several brands: ask */
  var mt=omMatches(m).filter(function(o){return !meetup(o)&&!(o.date&&m.d&&Math.abs((Date.parse(m.d)-Date.parse(o.date))/864e5)>21)});if(mt.length!==1)return;
  var o=mt[0],b=omBrand(m);omUndo[m.id]={oid:o.id,prev:JSON.stringify(o),items:JSON.stringify(items.filter(function(x){return x.order===o.id}))};omLink(o,m);omSet(m,'linked');setTimeout(scheduleSave,0);
  toast('🔗 '+b+'的訂購信自動接上這筆訂單',false,'<button type="button" data-omauto="'+esc(m.id)+'">復原</button>')})}
var omUndo={};
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-omauto]');if(!t)return;e.stopPropagation();
  var id=t.dataset.omauto,u=omUndo[id],m=OM.filter(function(x){return x.id===id})[0];if(!u)return;delete omUndo[id];
  ORDERS[u.oid]=JSON.parse(u.prev);var back={};JSON.parse(u.items).forEach(function(x){back[x.id]=x});items=items.map(function(x){return back[x.id]||x});
  if(m)omSet(m,'ask');omDone=null;render();scheduleSave();if(toastEl)toastEl.hidden=true;toast('已復原，這封信改成問你')},true);""")

# 9. no search term → no mail-search link
rep("""  var q=o.ono?o.ono:v.filter(Boolean).map(function(x){return '"'+x+'"'}).join(' OR ');return 'https://mail.google.com/mail/#search/'+encodeURIComponent(q)}""",
    """  var q=o.ono?o.ono:v.filter(Boolean).map(function(x){return '"'+x+'"'}).join(' OR ');return q?'https://mail.google.com/mail/#search/'+encodeURIComponent(q):''}""")
rep("""<div class="om-l"><a href="'+esc(omGmail(o))+'" target="_blank" rel="noopener">✉ 信箱搜「'+nm+'」↗</a><a""",
    """<div class="om-l">'+(omGmail(o)?'<a href="'+esc(omGmail(o))+'" target="_blank" rel="noopener">✉ 信箱搜「'+nm+'」↗</a>':'')+'<a""")
rep("""(o.mail?'<a href="'+esc(o.mail)+'" target="_blank" rel="noopener">✉ 原信 ↗</a>':'<a href="'+esc(omGmail(o))+'" target="_blank" rel="noopener">✉ 信箱搜這筆 ↗</a>')""",
    """(o.mail?'<a href="'+esc(o.mail)+'" target="_blank" rel="noopener">✉ 原信 ↗</a>':omGmail(o)?'<a href="'+esc(omGmail(o))+'" target="_blank" rel="noopener">✉ 信箱搜這筆 ↗</a>':'')""")
open(p,'w',encoding='utf-8').write(s);print('ok')
