# 11/26 v4: lighter folds, narrower receipt, tape sticks out above the PNG, cute "收進" button + receipt flies to its own column
P='99_TEMP/basket/pickup_patches.py'; T='99_TEMP/basket/_tex_patch.py'
s=open(P).read(); t=open(T).read()
def sub(src,old,new,cnt=1):
    assert src.count(old)==cnt,(old[:60],src.count(old)); return src.replace(old,new)
# --- lighter texture + folds (vertical one barely there: it crosses the text) ---
t=sub(t,"slope='0.5' intercept='0.53'","slope='0.36' intercept='0.655'")
t=sub(t,"slope='0.5' intercept='0.525'","slope='0.36' intercept='0.65'")
t=sub(t,"slope='0.5' intercept='0.515'","slope='0.36' intercept='0.64'")
t=sub(t,"<stop offset='.42' stop-color='#000' stop-opacity='.05'/><stop offset='.5' stop-color='#000' stop-opacity='.11'/><stop offset='.53' stop-color='#000' stop-opacity='.015'/>",
        "<stop offset='.42' stop-color='#000' stop-opacity='.025'/><stop offset='.5' stop-color='#000' stop-opacity='.06'/><stop offset='.53' stop-color='#000' stop-opacity='.01'/>")
t=sub(t,"<stop offset='.45' stop-color='#000' stop-opacity='.045'/><stop offset='.5' stop-color='#000' stop-opacity='.09'/><stop offset='.54' stop-color='#000' stop-opacity='.01'/>",
        "<stop offset='.45' stop-color='#000' stop-opacity='.012'/><stop offset='.5' stop-color='#000' stop-opacity='.03'/><stop offset='.54' stop-color='#000' stop-opacity='.004'/>")
open(T,'w').write(t)
# --- narrower PNG; tape drawn after the zigzag cut so it sticks out above the paper ---
s=sub(s,"rcTapePNG(x,W);\", s)","\", s)")
s=sub(s,"x.translate(W/2,20);x.rotate(-0.035);","x.translate(W/2,y0);x.rotate(-0.035);")
s=sub(s,"function rcTapePNG(x,W){","function rcTapePNG(x,W,y0){")
s=sub(s,"var w=190,h=36;","var w=168,h=34;")
s=sub(s,"x.translate(-w/2+18+k*44,-13)","x.translate(-w/2+16+k*38,-13)")
s=sub(s,"var sc=200/tw,cx=W/2-100;","var sc=170/tw,cx=W/2-85;")
s=sub(s,"var y=78,mono=","var y=60,mono=")
s=sub(s,"\"out.getContext('2d').drawImage(c,0,0);return rcCrease(out)}\"",
        "\"out.getContext('2d').drawImage(c,0,0);var pc=rcCrease(out),TP=20*s,fin=document.createElement('canvas');fin.width=pc.width;fin.height=pc.height+TP;var g2=fin.getContext('2d');g2.drawImage(pc,0,TP);g2.scale(s,s);rcTapePNG(g2,W,TP/s+4);return fin}\"")
s += ''  # placeholder
# W 420 -> 340 lives in basket_v3 source; patch it here on the built page
add = r'''
    # --- v4 (11/26): narrower PNG, cute file-away ---
    s = rep("function rcptPNG(head,R,foot){var W=420,", "function rcptPNG(head,R,foot){var W=340,", s)
    s = rep("    var p=fx.querySelector('.printer'),col=document.querySelector('.st-'+st);\n    if(col&&getComputedStyle(col).display!=='none'){var a=p.getBoundingClientRect(),b=col.getBoundingClientRect();p.style.transform='translate('+(b.left+b.width/2-(a.left+a.width/2))+'px,'+(b.top-a.top)+'px) scale(.2)';p.style.opacity='0'}\n    setTimeout(function(){fxClose();mTab=st;render();pulse('ico-'+st);toast(opt.msg||'進貨單收好了',true);if(opt.after)opt.after()},520);",
            "    rcFile(this,fx.querySelector('.printer'),st,function(){fxClose();mTab=st;render();rcLand(st);toast(opt.msg||'進貨單收好了',true);if(opt.after)opt.after()});", s)
    s = rep("function rcptPNG(head,R,foot){",
            "function rcVis(el){if(!el)return null;var r=el.getBoundingClientRect();return r.width&&r.height&&getComputedStyle(el).display!=='none'&&r.bottom>0&&r.top<innerHeight?r:null}\n"
            "function rcFile(btn,p,st,done){if(btn.dataset.busy)return;btn.dataset.busy=1;btn.classList.add('rc-pop');btn.innerHTML='<span class=\"e\" aria-hidden=\"true\">🥯</span> 收好囉！';\n"
            "  var br=btn.getBoundingClientRect(),E=['🥯','✨','🧾','✨','🥯','💛','✨'];E.forEach(function(e,i){var sp=document.createElement('span');sp.className='rc-spark';sp.textContent=e;var an=-Math.PI*(.1+.8*i/(E.length-1)),r=46+Math.random()*26;sp.style.left=(br.left+br.width/2)+'px';sp.style.top=(br.top+br.height/2)+'px';sp.style.setProperty('--dx',Math.cos(an)*r*1.4+'px');sp.style.setProperty('--dy',Math.sin(an)*r+'px');sp.style.setProperty('--r',(Math.random()*80-40)+'deg');document.body.appendChild(sp);setTimeout(function(){sp.remove()},700)});\n"
            "  setTimeout(function(){var tg=rcVis(document.getElementById('ico-'+st))||rcVis(document.querySelector('[data-mtab=\"'+st+'\"]'))||rcVis(document.querySelector('.col.st-'+st));\n"
            "    p.querySelectorAll('.rc-save,.btn').forEach(function(x){x.style.transition='opacity .15s';x.style.opacity='0'});\n"
            "    var a=p.getBoundingClientRect(),dx=tg?tg.left+tg.width/2-(a.left+a.width/2):0,dy=tg?tg.top+tg.height/2-(a.top+a.height/2):-innerHeight*.6;p.style.transition='none';\n"
            "    var an=p.animate([{transform:'translate(0,0) scale(1) rotate(0)',opacity:1},{transform:'translate(0,-10px) scale(.6,.2) rotate(-3deg)',opacity:1,offset:.28},{transform:'translate('+dx*.55+'px,'+(dy*.55-110)+'px) scale(.24,.1) rotate(10deg)',opacity:1,offset:.66},{transform:'translate('+dx+'px,'+dy+'px) scale(.05) rotate(22deg)',opacity:.3}],{duration:840,easing:'cubic-bezier(.5,0,.3,1)',fill:'forwards'});\n"
            "    an.onfinish=done},360)}\n"
            "function rcLand(st){var ic=document.getElementById('ico-'+st),tb=document.querySelector('[data-mtab=\"'+st+'\"]');[ic,tb].forEach(function(el){if(!el)return;el.classList.remove('rc-land');void el.offsetWidth;el.classList.add('rc-land');setTimeout(function(){el.classList.remove('rc-land')},800)});\n"
            "  var at=rcVis(ic)||rcVis(tb);if(at){var pl=document.createElement('span');pl.className='rc-plus';pl.textContent='🧾 +1';pl.style.left=(at.left+at.width/2)+'px';pl.style.top=at.top+'px';document.body.appendChild(pl);setTimeout(function(){pl.remove()},1000)}\n"
            "  var col=document.querySelector('.col.st-'+st);if(col){col.classList.add('rc-glow');setTimeout(function(){col.classList.remove('rc-glow')},900)}}\n"
            "function rcptPNG(head,R,foot){", s)
'''
css = r"""
/* v4: narrower receipt + cute file-away */
.printer{width:min(296px,calc(100vw - 32px))!important;margin-left:calc(min(296px,100vw - 32px) / -2)!important}
.printer .paper{padding-left:18px;padding-right:18px}
.paper .rc-tape{width:160px;margin-left:-80px}
.paper .rc-tape svg{width:24px;height:24px}
.paper .rc-bars svg{width:170px}
.printer .btn.rc-pop{opacity:1!important;animation:rcPop .42s cubic-bezier(.3,1.6,.5,1) both!important}
@keyframes rcPop{0%{transform:scale(1)}30%{transform:scale(.86,.8)}62%{transform:scale(1.12,1.08)}100%{transform:scale(1)}}
.rc-spark{position:fixed;z-index:200;pointer-events:none;font-size:18px;line-height:1;font-family:"Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif;animation:rcSpark .65s cubic-bezier(.2,.8,.3,1) forwards}
@keyframes rcSpark{0%{transform:translate(-50%,-50%) scale(.3);opacity:1}70%{opacity:1}100%{transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) scale(1.15) rotate(var(--r));opacity:0}}
.st-ico.rc-land,[data-mtab].rc-land{animation:rcLand .7s cubic-bezier(.3,1.7,.5,1)}
@keyframes rcLand{0%{transform:scale(1)}35%{transform:scale(1.4) rotate(-10deg)}65%{transform:scale(.92) rotate(4deg)}100%{transform:scale(1)}}
.col.rc-glow{box-shadow:0 0 0 3px #a7a9f7;transition:box-shadow .3s}
.rc-plus{position:fixed;z-index:200;pointer-events:none;transform:translate(-50%,-100%);font-size:13px;font-weight:800;color:#7a3fc4;background:#fff;border:1px solid #a7a9f7;border-radius:999px;height:24px;display:flex;align-items:center;padding:0 10px;font-family:inherit;animation:rcPlus 1s ease-out forwards}
@keyframes rcPlus{0%{opacity:0;transform:translate(-50%,-60%) scale(.6)}20%{opacity:1;transform:translate(-50%,-120%) scale(1.05)}100%{opacity:0;transform:translate(-50%,-230%) scale(1)}}
@media (prefers-reduced-motion:reduce){.rc-spark,.rc-plus{display:none}.printer .btn.rc-pop,.st-ico.rc-land,[data-mtab].rc-land{animation:none!important}}
"""
s=s.replace("    j = s.rindex('</style>')", add+"    j = s.rindex('</style>')",1)
s=sub(s,'/* receipt v3: tape + barcode */','/* receipt v3: tape + barcode */'+css)
# reset texture anchors so _tex_patch can re-apply
a=s.index('.printer .paper{position:relative;background:#fff}'); b=s.index('.printer .paper-clip{filter')
s=s[:a]+'.printer .paper{position:relative;background:#fff}\n'+s[b:]
a=s.index('            "var RC_TEX=new Image();'); b=s.index('            "function rcptPNG(head,R,foot){", s)')
s=s[:a]+'            "var RC_TEX=new Image();\\n"\n'+s[b:]
open(P,'w').write(s); print('ok')
